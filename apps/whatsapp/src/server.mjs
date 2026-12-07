/**
 * Lumi Flights — mini-serviço WhatsApp (Baileys).
 * Processo sempre ligado (local ou Railway). O BFF só chama POST /send.
 */
import { createServer } from "node:http";
import { mkdir, readFile, writeFile, access } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import makeWASocket, {
  DisconnectReason,
  useMultiFileAuthState,
  fetchLatestBaileysVersion,
} from "@whiskeysockets/baileys";
import pino from "pino";
import qrcode from "qrcode";
import qrcodeTerminal from "qrcode-terminal";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.join(__dirname, "..");
const MONOREPO_ROOT = path.join(ROOT, "..", "..");

async function loadEnvFile(filePath) {
  try {
    await access(filePath);
    const raw = await readFile(filePath, "utf8");
    for (const line of raw.split(/\r?\n/)) {
      const trimmed = line.trim();
      if (!trimmed || trimmed.startsWith("#")) continue;
      const i = trimmed.indexOf("=");
      if (i < 0) continue;
      const key = trimmed.slice(0, i).trim();
      let value = trimmed.slice(i + 1).trim();
      if (
        (value.startsWith('"') && value.endsWith('"')) ||
        (value.startsWith("'") && value.endsWith("'"))
      ) {
        value = value.slice(1, -1);
      }
      if (!(key in process.env)) process.env[key] = value;
    }
  } catch {
    /* optional */
  }
}

await loadEnvFile(path.join(MONOREPO_ROOT, "apps/bff/.env.local"));
await loadEnvFile(path.join(ROOT, ".env.local"));

const AUTH_DIR = path.join(ROOT, ".data", "baileys-auth");
const STATE_FILE = path.join(ROOT, ".data", "baileys-state.json");

const PORT = Number(
  process.env.WHATSAPP_BAILEYS_PORT || process.env.PORT || 3003,
);
const API_KEY = (
  process.env.WHATSAPP_BAILEYS_API_KEY ||
  process.env.WHATSAPP_API_KEY ||
  ""
).trim();

const logger = pino({ level: process.env.LOG_LEVEL || "info" });

/** @type {import('@whiskeysockets/baileys').WASocket | null} */
let sock = null;
/** @type {'disconnected' | 'qr' | 'connecting' | 'ready'} */
let status = "disconnected";
/** @type {string | null} */
let lastQrDataUrl = null;
/** @type {string | null} */
let lastQrRaw = null;
/** @type {string | null} */
let connectedAs = null;

async function saveState() {
  await mkdir(path.dirname(STATE_FILE), { recursive: true });
  await writeFile(
    STATE_FILE,
    JSON.stringify(
      {
        status,
        connectedAs,
        updatedAt: new Date().toISOString(),
        hasQr: Boolean(lastQrRaw),
      },
      null,
      2,
    ),
    "utf8",
  );
}

function onlyDigits(value) {
  return String(value || "").replace(/\D/g, "");
}

function toJid(raw) {
  let digits = onlyDigits(raw);
  if (!digits) return null;
  if (!digits.startsWith("55") && digits.length <= 11) digits = `55${digits}`;
  return `${digits}@s.whatsapp.net`;
}

function authorized(req) {
  if (!API_KEY) return true;
  const header = req.headers.authorization || "";
  const key = req.headers["x-api-key"] || "";
  const bearer = header.startsWith("Bearer ") ? header.slice(7) : "";
  return key === API_KEY || bearer === API_KEY;
}

async function readJson(req) {
  const chunks = [];
  for await (const chunk of req) chunks.push(chunk);
  if (!chunks.length) return {};
  try {
    return JSON.parse(Buffer.concat(chunks).toString("utf8"));
  } catch {
    return {};
  }
}

function sendJson(res, statusCode, payload) {
  const body = JSON.stringify(payload);
  res.writeHead(statusCode, {
    "Content-Type": "application/json; charset=utf-8",
    "Access-Control-Allow-Origin": "*",
    "Access-Control-Allow-Headers": "Content-Type, Authorization, x-api-key",
    "Access-Control-Allow-Methods": "GET, POST, OPTIONS",
  });
  res.end(body);
}

async function startSocket() {
  await mkdir(AUTH_DIR, { recursive: true });
  const { state, saveCreds } = await useMultiFileAuthState(AUTH_DIR);
  const { version } = await fetchLatestBaileysVersion();

  status = "connecting";
  lastQrDataUrl = null;
  lastQrRaw = null;
  await saveState();

  sock = makeWASocket({
    version,
    auth: state,
    logger: pino({ level: "silent" }),
    printQRInTerminal: false,
    syncFullHistory: false,
    markOnlineOnConnect: false,
  });

  sock.ev.on("creds.update", saveCreds);

  sock.ev.on("connection.update", async (update) => {
    const { connection, lastDisconnect, qr } = update;

    if (qr) {
      status = "qr";
      lastQrRaw = qr;
      lastQrDataUrl = await qrcode.toDataURL(qr);
      qrcodeTerminal.generate(qr, { small: true });
      logger.info(
        "Escaneie o QR com WhatsApp → Aparelhos conectados → Conectar um aparelho.",
      );
      await saveState();
    }

    if (connection === "open") {
      status = "ready";
      lastQrRaw = null;
      lastQrDataUrl = null;
      connectedAs = sock?.user?.id?.split(":")[0] || sock?.user?.id || null;
      logger.info({ connectedAs }, "Baileys conectado.");
      await saveState();
    }

    if (connection === "close") {
      const code = lastDisconnect?.error?.output?.statusCode;
      const shouldReconnect = code !== DisconnectReason.loggedOut;
      status = "disconnected";
      connectedAs = null;
      await saveState();
      logger.warn({ code, shouldReconnect }, "Conexão WhatsApp fechada.");
      if (shouldReconnect) {
        setTimeout(() => {
          void startSocket();
        }, 2500);
      } else {
        logger.error(
          "Sessão deslogada. Apague apps/whatsapp/.data/baileys-auth e reinicie para novo QR.",
        );
      }
    }
  });
}

async function sendText(number, text) {
  if (!sock || status !== "ready") {
    return {
      ok: false,
      error: "WhatsApp Baileys ainda não está conectado. Escaneie o QR.",
    };
  }
  const jid = toJid(number);
  if (!jid) return { ok: false, error: "Número inválido." };
  await sock.sendMessage(jid, { text: String(text || "") });
  return { ok: true };
}

const server = createServer(async (req, res) => {
  if (req.method === "OPTIONS") {
    sendJson(res, 204, {});
    return;
  }

  const url = new URL(req.url || "/", `http://localhost:${PORT}`);

  if (url.pathname === "/health") {
    sendJson(res, 200, { ok: true, status, connectedAs, engine: "baileys" });
    return;
  }

  // Página simples com QR (útil no browser / Railway)
  if (url.pathname === "/qr" && req.method === "GET") {
    if (!authorized(req) && API_KEY) {
      // Permite ver QR com ?key= se não houver header
      const key = url.searchParams.get("key") || "";
      if (key !== API_KEY) {
        sendJson(res, 401, { ok: false, error: "Não autorizado." });
        return;
      }
    }
    const html = `<!doctype html>
<html lang="pt">
<head>
  <meta charset="utf-8"/>
  <meta http-equiv="refresh" content="8"/>
  <title>Lumi Flights — WhatsApp QR</title>
  <style>
    body{font-family:system-ui,sans-serif;max-width:480px;margin:2rem auto;padding:0 1rem;background:#faf7f2;color:#2b1d14}
    img{max-width:100%;border-radius:12px;background:#fff;padding:12px}
    code{background:#eee;padding:2px 6px;border-radius:4px}
  </style>
</head>
<body>
  <h1>Lumi Flights · WhatsApp</h1>
  <p>Estado: <strong>${status}</strong>${connectedAs ? ` · ${connectedAs}` : ""}</p>
  ${
    lastQrDataUrl
      ? `<p>Escaneie no telemóvel (Aparelhos conectados):</p><img src="${lastQrDataUrl}" alt="QR WhatsApp"/>`
      : status === "ready"
        ? `<p>Ligado. Pronto a enviar.</p>`
        : `<p>A aguardar QR… esta página actualiza sozinha.</p>`
  }
  <p><small>API: <code>/status</code> · <code>/send</code> · <code>/health</code></small></p>
</body>
</html>`;
    res.writeHead(200, { "Content-Type": "text/html; charset=utf-8" });
    res.end(html);
    return;
  }

  if (!authorized(req)) {
    sendJson(res, 401, { ok: false, error: "Não autorizado." });
    return;
  }

  if (url.pathname === "/status" && req.method === "GET") {
    sendJson(res, 200, {
      ok: true,
      status,
      connectedAs,
      hasQr: Boolean(lastQrRaw),
      qrDataUrl: lastQrDataUrl,
      engine: "baileys",
      hint:
        status === "qr"
          ? "Abra WhatsApp → Aparelhos conectados → Conectar um aparelho e escaneie o QR."
          : status === "ready"
            ? "Pronto para enviar mensagens pelo número conectado."
            : "Aguardando conexão.",
    });
    return;
  }

  if (url.pathname === "/send" && req.method === "POST") {
    const body = await readJson(req);
    const number = body.number || body.to || body.telefone || "";
    const text = body.text || body.message || body.mensagem || "";
    if (!number || !text) {
      sendJson(res, 400, { ok: false, error: "Informe number e text." });
      return;
    }
    try {
      const result = await sendText(number, text);
      sendJson(res, result.ok ? 200 : 503, result);
    } catch (error) {
      sendJson(res, 500, {
        ok: false,
        error: error instanceof Error ? error.message : "Falha ao enviar.",
      });
    }
    return;
  }

  if (url.pathname === "/reconnect" && req.method === "POST") {
    try {
      sock?.end(undefined);
    } catch {
      /* ignore */
    }
    sock = null;
    await startSocket();
    sendJson(res, 200, { ok: true, status });
    return;
  }

  sendJson(res, 404, { ok: false, error: "Rota não encontrada." });
});

await startSocket();
server.listen(PORT, () => {
  logger.info(`Lumi Flights WhatsApp (Baileys) em http://localhost:${PORT}`);
  logger.info(`QR no browser: http://localhost:${PORT}/qr?key=…`);
  if (!API_KEY) {
    logger.warn("WHATSAPP_BAILEYS_API_KEY vazio — o endpoint fica aberto.");
  }
});

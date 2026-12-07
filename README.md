# Lumi Flights (monorepo)

Monitorização de preços de voos **Portugal → Rio de Janeiro** (jan–mar 2027).

> **Dados simulados** nesta fase. Sem APIs reais de tarifas e sem compras automáticas.

## Arquitetura

```
apps/
  web/       Flutter Web  → interface
  bff/       Next.js      → BFF (API + serviços + Supabase)
  whatsapp/  Baileys      → envio WhatsApp (processo sempre ligado)
supabase/ migrações SQL
```

```
Flutter (web) ──► BFF (bff) ──► Supabase / Mock
                     │
                     └──► WhatsApp (apps/whatsapp) ──► telemóvel
```

## Arranque

### 1. BFF

```bash
npm install
npm run dev:bff
```

API em [http://localhost:3000](http://localhost:3000)  
Health: [http://localhost:3000/api/health](http://localhost:3000/api/health)

### 1b. WhatsApp (Baileys)

Noutro terminal:

```bash
npm run dev:whatsapp
```

- Health: [http://localhost:3003/health](http://localhost:3003/health)
- QR: [http://localhost:3003/qr?key=lumi-baileys-local](http://localhost:3003/qr?key=lumi-baileys-local)

**Railway (mesmo repo `lumi-flights`):** Root Directory = `apps/whatsapp`, variável `WHATSAPP_BAILEYS_API_KEY`, Generate Domain, volume `/app/.data`. No BFF (Vercel) põe `WHATSAPP_BAILEYS_URL` = essa URL.

### 2. Flutter Web

Noutro terminal:

```bash
cd apps/web
flutter pub get
flutter run -d chrome
```

Ou na raiz: `npm run dev:web`

## Endpoints do BFF

| Método | Rota | Descrição |
|--------|------|-----------|
| GET | `/api/health` | Estado do serviço |
| GET | `/api/configuracao` | Configuração padrão |
| GET | `/api/voos` | Ofertas (filtros via query) |
| GET | `/api/historico` | Histórico de preços |
| GET | `/api/oportunidades` | Oportunidades |
| GET | `/api/supabase/status` | Estado da ligação Supabase |
| POST | `/api/notificacoes/teste` | Stub de e-mail |

## Variáveis sensíveis

Ficheiro **não versionado**: `apps/bff/.env.local`

```env
NEXT_PUBLIC_SUPABASE_URL=https://seu-projeto.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=sb_publishable_...
SUPABASE_SECRET_KEY=sb_secret_...

# WhatsApp via Baileys externo (Plaina) — não embutido neste repo
WHATSAPP_BAILEYS_URL=http://localhost:3003
WHATSAPP_BAILEYS_API_KEY=teste-local-123
```

Teste manual (BFF a correr + Baileys `ready`):

```bash
curl -X POST http://localhost:3000/api/notificacoes/whatsapp-teste \
  -H "Content-Type: application/json" \
  -d "{\"number\":\"5599999999999\",\"text\":\"Lumi Flights teste\"}"
```

## Publicar na Vercel (2 projetos)

### A) BFF (`apps/bff`) — Next.js

| Ficheiro | Função |
|----------|--------|
| `apps/bff/vercel.json` | Install/build do BFF |
| `scripts/vercel-install.sh` / `vercel-build.sh` | npm workspaces + build Next |

1. Novo projeto Vercel → repo `lumi-flights`
2. **Root Directory** = `apps/bff`
3. Env: `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY`, `SUPABASE_SECRET_KEY`, Baileys, `PUBLIC_WEB_URL` (URL do Flutter)
4. Deploy

### B) Web (`apps/web`) — Flutter Web (estático)

| Ficheiro | Função |
|----------|--------|
| `apps/web/vercel.json` | Install Flutter + `flutter build web` |
| `scripts/vercel-web-install.sh` / `vercel-web-build.sh` | SDK + build |

1. **Outro** projeto Vercel → mesmo repo
2. **Root Directory** = `apps/web` (obrigatório — senão usa os scripts do BFF e falha)
3. Framework Preset: **Other**
4. Env: `BFF_BASE_URL` = URL pública do BFF (ex. `https://lumi-flights-bff.vercel.app`)
5. Deploy

Não uses a `vercel.json` da raiz para o Web. Baileys **não** vai para a Vercel.

## Supabase

1. Preencha `apps/bff/.env.local`
2. Execute `supabase/migrations/001_initial.sql` no SQL Editor
3. Veja o estado em `/api/supabase/status` ou no ecrã Configuração da app Flutter

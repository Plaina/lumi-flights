# Lumi Flights (monorepo)

Monitorização de preços de voos **Portugal → Rio de Janeiro** (jan–mar 2027).

> **Dados simulados** nesta fase. Sem APIs reais de tarifas e sem compras automáticas.

## Arquitetura

```
apps/
  web/    Flutter Web  → interface
  bff/    Next.js      → BFF (API + serviços + Supabase)
supabase/ migrações SQL
```

```
Flutter (apps/web)  ──HTTP──►  Next.js BFF (apps/bff)  ──►  Supabase / MockFlightProvider
```

## Arranque

### 1. BFF

```bash
npm install
npm run dev:bff
```

API em [http://localhost:3000](http://localhost:3000)  
Health: [http://localhost:3000/api/health](http://localhost:3000/api/health)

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

## Publicar o BFF na Vercel

O deploy é do **Next.js BFF** (`apps/bff`). A UI Flutter Web é publicada à parte.

Os comandos de install/build ficam na **raiz do monorepo**:

| Ficheiro | Função |
|----------|--------|
| `vercel.json` | Configuração Vercel na raiz |
| `scripts/vercel-install.sh` | `npm install` nos workspaces |
| `scripts/vercel-build.sh` | build de `@lumi-flights/bff` |
| `apps/bff/vercel.json` | Aponta para `../../scripts/...` quando o Root Directory é `apps/bff` |

### Passos

1. Importe o repositório na Vercel.
2. Em **Project Settings → General → Root Directory**, escolha `apps/bff`  
   (necessário para a Vercel detetar o Next.js; os scripts continuam na raiz).
3. Em **Settings → Environment Variables**, adicione:
   - `NEXT_PUBLIC_SUPABASE_URL`
   - `NEXT_PUBLIC_SUPABASE_ANON_KEY`
   - `SUPABASE_SECRET_KEY`
4. Faça o deploy.

Não foram incluídos crons de outros projetos. Quando houver jobs do Lumi Flights, adicionamos em `crons`.

## Supabase

1. Preencha `apps/bff/.env.local`
2. Execute `supabase/migrations/001_initial.sql` no SQL Editor
3. Veja o estado em `/api/supabase/status` ou no ecrã Configuração da app Flutter

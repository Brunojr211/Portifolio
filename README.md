# ENEM Mentor IA (SaaS MVP)

MVP SaaS para estudantes do ENEM com resolução de questões por IA (Gemini), áudio explicativo (Fish Audio), dashboard, histórico, créditos e monetização com Stripe.

## Stack
- Node.js + Express
- SQLite (better-sqlite3)
- Frontend web moderno em HTML/CSS/JS
- JWT + bcrypt
- Gemini API + Fish Audio API + Stripe Checkout

## Funcionalidades
- Login e registro com autenticação JWT
- Upload de imagem da questão ENEM
- OCR + resolução passo a passo com Gemini
- Conversão da resposta para áudio com Fish Audio
- Histórico de perguntas por usuário
- Dashboard do aluno com métricas
- Cache por hash da imagem para economizar API
- Sistema de créditos (consumo por pergunta)
- Planos: Gratuito e Pago (Pro)
- Pagamento via Stripe Checkout
- Segurança (`helmet`), logs (`morgan`), rate limit por usuário

## Instalação
```bash
npm install
cp .env.example .env
npm run dev
```
Acesse `http://localhost:3000`.

## Variáveis de ambiente
```env
PORT=3000
GEMINI_API_KEY=
FISH_AUDIO_API_KEY=
JWT_SECRET=super-secret-change-me
DEFAULT_CREDITS=10
FREE_PLAN_NAME=free
PRO_PLAN_NAME=pro
PRO_PLAN_CREDITS=200
STRIPE_SECRET_KEY=
STRIPE_PRICE_ID=
STRIPE_WEBHOOK_SECRET=
APP_URL=http://localhost:3000
```

## Endpoints
### Auth
- `POST /auth/register`
- `POST /auth/login`

### Questões
- `POST /question/upload` (Bearer token + form-data `image`)

### Histórico
- `GET /history` (Bearer token)

### Dashboard
- `GET /dashboard/summary` (Bearer token)

### Billing (Stripe)
- `POST /billing/checkout` (Bearer token)
- `POST /billing/webhook` (Stripe webhook)

## Fluxo de planos
- **Plano Gratuito**: usuário começa com `DEFAULT_CREDITS`.
- **Plano Pro (Pago)**: pagamento aprovado no Stripe altera plano para `pro` e adiciona `PRO_PLAN_CREDITS`.

## Deploy (Render/Railway)
- Dockerfile pronto.
- Configure variáveis de ambiente no provider.
- Configure webhook Stripe para `POST /billing/webhook`.

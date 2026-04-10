# ENEM Mentor IA (SaaS MVP)

MVP SaaS para estudantes do ENEM com resolução de questões por IA (Gemini), áudio explicativo (Fish Audio), dashboard, histórico, créditos e monetização com Stripe.

## Funcionalidades principais
- Login e registro com JWT
- Upload de imagem de questão ENEM
- Resposta didática passo a passo + áudio
- Histórico por usuário
- Dashboard do aluno
- Cache para reduzir custo de IA
- Sistema de créditos
- Sistema de planos (Gratuito + Pro)
- Checkout Stripe para compra de plano pago

## Planos
- **Gratuito (`free`)**: inicia com `DEFAULT_CREDITS`
- **Pro (`pro`)**: adição de `PRO_PLAN_CREDITS` após pagamento aprovado

## Endpoints
### Público
- `GET /plans` -> lista os planos disponíveis

### Autenticado
- `POST /auth/register`
- `POST /auth/login`
- `POST /question/upload`
- `GET /history`
- `GET /dashboard/summary`
- `GET /billing/status`
- `POST /billing/checkout` com body `{ "planId": "pro" }`

### Webhook
- `POST /billing/webhook` (Stripe)

## Variáveis de ambiente
Veja `.env.example` para configuração completa (Gemini, Fish Audio, JWT e Stripe).

## Rodando local
```bash
npm install
cp .env.example .env
npm run dev
```

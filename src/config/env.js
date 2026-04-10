const dotenv = require('dotenv');

dotenv.config();

const required = ['JWT_SECRET'];

required.forEach((key) => {
  if (!process.env[key]) {
    throw new Error(`Variável obrigatória ausente: ${key}`);
  }
});

module.exports = {
  port: Number(process.env.PORT || 3000),
  geminiApiKey: process.env.GEMINI_API_KEY || '',
  fishAudioApiKey: process.env.FISH_AUDIO_API_KEY || '',
  jwtSecret: process.env.JWT_SECRET,
  defaultCredits: Number(process.env.DEFAULT_CREDITS || 10),
  freePlanName: process.env.FREE_PLAN_NAME || 'free',
  proPlanName: process.env.PRO_PLAN_NAME || 'pro',
  proPlanCredits: Number(process.env.PRO_PLAN_CREDITS || 200),
  stripeSecretKey: process.env.STRIPE_SECRET_KEY || '',
  stripePriceId: process.env.STRIPE_PRICE_ID || '',
  stripeWebhookSecret: process.env.STRIPE_WEBHOOK_SECRET || '',
  appUrl: process.env.APP_URL || 'http://localhost:3000',
};

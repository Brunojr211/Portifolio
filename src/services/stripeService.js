const axios = require('axios');
const {
  stripeSecretKey,
  stripePriceId,
  appUrl,
  proPlanCredits,
  proPlanName,
} = require('../config/env');
const { updateStripeCustomerId, activateProPlan, findUserById } = require('../models/userModel');
const { createPendingPayment, markPaymentAsPaid } = require('../models/paymentModel');
const { getPlanById } = require('./planService');

const stripeApi = axios.create({
  baseURL: 'https://api.stripe.com/v1',
  timeout: 30000,
  headers: {
    Authorization: `Bearer ${stripeSecretKey}`,
    'Content-Type': 'application/x-www-form-urlencoded',
  },
});

function assertStripeConfig() {
  if (!stripeSecretKey || !stripePriceId) {
    const err = new Error('Stripe não configurado. Defina STRIPE_SECRET_KEY e STRIPE_PRICE_ID.');
    err.status = 500;
    throw err;
  }
}

function toFormBody(payload) {
  return new URLSearchParams(payload).toString();
}

async function ensureStripeCustomer(user) {
  if (user.stripe_customer_id) {
    return user.stripe_customer_id;
  }

  const body = toFormBody({ email: user.email, name: user.name });
  const { data } = await stripeApi.post('/customers', body);
  updateStripeCustomerId(user.id, data.id);
  return data.id;
}

async function createCheckoutSession(user, planId = proPlanName) {
  assertStripeConfig();
  const plan = getPlanById(planId);

  if (!plan || plan.priceCents <= 0) {
    const err = new Error('Plano inválido para checkout.');
    err.status = 400;
    throw err;
  }

  const customerId = await ensureStripeCustomer(user);
  const body = toFormBody({
    mode: 'payment',
    customer: customerId,
    success_url: `${appUrl}/?payment=success`,
    cancel_url: `${appUrl}/?payment=cancelled`,
    'line_items[0][price]': stripePriceId,
    'line_items[0][quantity]': '1',
    'metadata[userId]': String(user.id),
    'metadata[plan]': plan.id,
  });

  const { data } = await stripeApi.post('/checkout/sessions', body);
  createPendingPayment({ userId: user.id, stripeSessionId: data.id });

  return {
    checkoutUrl: data.url,
    sessionId: data.id,
  };
}

function applySuccessfulPayment(session) {
  const userId = Number(session?.metadata?.userId);
  const planId = session?.metadata?.plan || proPlanName;
  const plan = getPlanById(planId);

  if (!userId || !plan) return;

  const creditsToAdd = plan.id === proPlanName ? proPlanCredits : plan.credits;
  activateProPlan(userId, creditsToAdd, plan.id);
  markPaymentAsPaid({
    stripeSessionId: session.id,
    paymentIntent: session.payment_intent || null,
    amount: session.amount_total || 0,
    currency: session.currency || 'usd',
  });
}

function getBillingStatus(userId) {
  const user = findUserById(userId);
  return {
    plan: user.plan,
    credits: user.credits,
    stripeCustomerId: user.stripe_customer_id || null,
  };
}

module.exports = {
  createCheckoutSession,
  applySuccessfulPayment,
  getBillingStatus,
};

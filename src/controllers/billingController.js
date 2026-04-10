const crypto = require('crypto');
const { stripeWebhookSecret, proPlanName } = require('../config/env');
const { findUserById } = require('../models/userModel');
const {
  createCheckoutSession,
  applySuccessfulPayment,
  getBillingStatus,
} = require('../services/stripeService');

async function createCheckoutController(req, res, next) {
  try {
    const user = findUserById(req.user.id);
    const planId = req.body?.planId || proPlanName;
    const session = await createCheckoutSession(user, planId);
    res.status(200).json(session);
  } catch (error) {
    next(error);
  }
}

function getBillingStatusController(req, res, next) {
  try {
    const data = getBillingStatus(req.user.id);
    res.status(200).json(data);
  } catch (error) {
    next(error);
  }
}

function verifyStripeSignature(rawBody, signatureHeader) {
  if (!stripeWebhookSecret) return true;
  if (!signatureHeader) return false;

  const parts = Object.fromEntries(
    signatureHeader.split(',').map((segment) => {
      const [k, v] = segment.split('=');
      return [k, v];
    })
  );

  if (!parts.t || !parts.v1) return false;

  const signedPayload = `${parts.t}.${rawBody}`;
  const expected = crypto
    .createHmac('sha256', stripeWebhookSecret)
    .update(signedPayload, 'utf8')
    .digest('hex');

  return expected === parts.v1;
}

function stripeWebhookController(req, res, next) {
  try {
    const signature = req.headers['stripe-signature'];
    const rawBody = req.body.toString('utf8');

    if (!verifyStripeSignature(rawBody, signature)) {
      return res.status(400).json({ error: 'Assinatura Stripe inválida' });
    }

    const event = JSON.parse(rawBody);

    if (event.type === 'checkout.session.completed') {
      applySuccessfulPayment(event.data.object);
    }

    return res.status(200).json({ received: true });
  } catch (error) {
    return next(error);
  }
}

module.exports = {
  createCheckoutController,
  getBillingStatusController,
  stripeWebhookController,
};

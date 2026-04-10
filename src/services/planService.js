const { freePlanName, proPlanName, defaultCredits, proPlanCredits } = require('../config/env');

const plans = [
  {
    id: freePlanName,
    name: 'Plano Gratuito',
    priceCents: 0,
    credits: defaultCredits,
    description: 'Ideal para começar seus estudos com IA.',
    features: ['Upload de questões', 'Explicação em texto', 'Histórico básico'],
  },
  {
    id: proPlanName,
    name: 'Plano Pro',
    priceCents: 2990,
    credits: proPlanCredits,
    description: 'Para uso intensivo com mais créditos e prioridade.',
    features: ['Tudo do plano gratuito', 'Mais créditos', 'Prioridade no suporte'],
  },
];

function listPlans() {
  return plans;
}

function getPlanById(id) {
  return plans.find((plan) => plan.id === id);
}

module.exports = { listPlans, getPlanById };

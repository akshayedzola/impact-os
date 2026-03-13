import Stripe from 'stripe'

export const stripe = new Stripe(process.env.STRIPE_SECRET_KEY ?? 'sk_test_placeholder', {
  apiVersion: '2025-02-24.acacia',
  typescript: true,
})

export const PLANS = {
  free: {
    name: 'Free',
    price: 0,
    projects: 1,
    features: ['1 project', 'Basic data model', 'AI chat (limited)', 'No export'],
  },
  starter: {
    name: 'Starter',
    price: 29,
    priceId: process.env.STRIPE_STARTER_PRICE_ID ?? '',
    projects: 5,
    features: ['5 projects', 'Full AI blueprint', 'DOCX & XLSX export', 'Chat assistant', 'All sections'],
  },
  pro: {
    name: 'Pro',
    price: 79,
    priceId: process.env.STRIPE_PRO_PRICE_ID ?? '',
    projects: Infinity,
    features: ['Unlimited projects', 'Priority AI (GPT-4o)', 'All export formats', 'Templates library', 'Custom templates'],
  },
  enterprise: {
    name: 'Enterprise',
    price: null,
    features: ['Team access', 'Custom templates', 'API access', 'White-label', 'Dedicated support'],
  },
} as const

export type PlanKey = keyof typeof PLANS

export interface PaymentProduct {
  product_id: string;
  plan_key: string;
  name: string;
  description: string;
  amount_cents: number;
  currency: string;
  interval: "month" | "year" | "one-time";
  credits: number;
}

export const PAYMENT_CATALOG: PaymentProduct[] = [
  {
    product_id: "quick_pass",
    plan_key: "quick_pass",
    name: "DolphinRadar Instant Report Pass (100 Credits)",
    description: "One-time pass: 100 credits to unlock up to 20 full Instagram profile reports, highlights, CSV exports & tracked watchlists.",
    amount_cents: 499,
    currency: "USD",
    interval: "one-time",
    credits: 100,
  },
  {
    product_id: "starter_monthly",
    plan_key: "starter",
    name: "DolphinRadar Starter (Monthly · 300 Credits)",
    description: "300 monthly credits for full public Instagram analytics, tracked watchlists, AI insights, and CSV exports.",
    amount_cents: 1499,
    currency: "USD",
    interval: "month",
    credits: 300,
  },
  {
    product_id: "starter_yearly",
    plan_key: "starter",
    name: "DolphinRadar Starter (Annual · 3,600 Credits)",
    description: "3,600 annual credits for ongoing public Instagram profile tracking, full reports, and CSV exports.",
    amount_cents: 11988,
    currency: "USD",
    interval: "year",
    credits: 3600,
  },
  {
    product_id: "pro_monthly",
    plan_key: "pro",
    name: "DolphinRadar Pro Growth (Monthly · 1,000 Credits)",
    description: "1,000 monthly credits for multi-account Instagram tracking, priority refresh cadence, and unlimited CSV exports.",
    amount_cents: 2999,
    currency: "USD",
    interval: "month",
    credits: 1000,
  },
  {
    product_id: "pro_yearly",
    plan_key: "pro",
    name: "DolphinRadar Pro Growth (Annual · 12,000 Credits)",
    description: "12,000 annual credits for marketers & creators tracking up to 15 public Instagram profiles.",
    amount_cents: 23988,
    currency: "USD",
    interval: "year",
    credits: 12000,
  },
  {
    product_id: "agency_monthly",
    plan_key: "agency",
    name: "DolphinRadar Agency (Monthly · 3,500 Credits)",
    description: "3,500 monthly credits for agency teams vetting influencers and monitoring watchlists at scale.",
    amount_cents: 7999,
    currency: "USD",
    interval: "month",
    credits: 3500,
  },
  {
    product_id: "agency_yearly",
    plan_key: "agency",
    name: "DolphinRadar Agency (Annual · 42,000 Credits)",
    description: "42,000 annual credits for high-volume agency Instagram audits and client-ready CSV exports.",
    amount_cents: 65988,
    currency: "USD",
    interval: "year",
    credits: 42000,
  },
];

const PLAN_TO_SKUS: Record<string, [string, string]> = {
  quick_pass: ["quick_pass", "quick_pass"],
  starter: ["starter_monthly", "starter_yearly"],
  pro: ["pro_monthly", "pro_yearly"],
  "pro growth": ["pro_monthly", "pro_yearly"],
  agency: ["agency_monthly", "agency_yearly"],
};

export function getPaymentProduct(productId: string): PaymentProduct | undefined {
  return PAYMENT_CATALOG.find((item) => item.product_id === productId);
}

export function resolvePlanSku(
  planIdOrName: string | undefined,
  annual: boolean,
): string | null {
  if (!planIdOrName) return null;
  const key = planIdOrName.trim().toLowerCase();
  const pair = PLAN_TO_SKUS[key];
  if (!pair) return null;
  return annual ? pair[1] : pair[0];
}

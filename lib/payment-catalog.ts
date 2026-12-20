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

export interface PlanDisplayPricing {
  monthlyDisplay: string;
  monthlyNumeric: string;
  annualMonthlyDisplay: string;
  annualMonthlyNumeric: string;
  annualTotalDisplay: string;
  annualTotalNumeric: string;
}

export const PAYMENT_CATALOG: PaymentProduct[] = [
  {
    product_id: "quick_pass",
    plan_key: "quick_pass",
    name: "DolphinRadar Instant Report Pass (100 Credits)",
    description:
      "One-time pass ($2.49): 100 credits to unlock up to 20 full 12-module Instagram profile reports, Reels leaderboards, 7-platform handle radar, CSV/JSON exports & tracked watchlists.",
    amount_cents: 249,
    currency: "USD",
    interval: "one-time",
    credits: 100,
  },
  {
    product_id: "starter_monthly",
    plan_key: "starter",
    name: "DolphinRadar Starter (Monthly · 300 Credits)",
    description:
      "300 monthly credits ($2.49/mo) for full 12-module public Instagram analytics, 3 tracked watchlists, AI persona insights, 7-platform radar, and CSV/JSON exports.",
    amount_cents: 249,
    currency: "USD",
    interval: "month",
    credits: 300,
  },
  {
    product_id: "starter_yearly",
    plan_key: "starter",
    name: "DolphinRadar Starter (Annual · 3,600 Credits)",
    description:
      "3,600 annual credits ($23.88/yr · $1.99/mo) for ongoing public Instagram profile tracking, full 12-module reports, and CSV/JSON exports.",
    amount_cents: 2388,
    currency: "USD",
    interval: "year",
    credits: 3600,
  },
  {
    product_id: "pro_monthly",
    plan_key: "pro",
    name: "DolphinRadar Pro Growth (Monthly · 1,000 Credits)",
    description:
      "1,000 monthly credits ($7.99/mo) for multi-account Instagram tracking (15 profiles), priority refresh cadence, side-by-side benchmarking, and unlimited CSV/JSON exports.",
    amount_cents: 799,
    currency: "USD",
    interval: "month",
    credits: 1000,
  },
  {
    product_id: "pro_yearly",
    plan_key: "pro",
    name: "DolphinRadar Pro Growth (Annual · 12,000 Credits)",
    description:
      "12,000 annual credits ($71.88/yr · $5.99/mo) for marketers & creators tracking up to 15 public Instagram profiles.",
    amount_cents: 7188,
    currency: "USD",
    interval: "year",
    credits: 12000,
  },
  {
    product_id: "agency_monthly",
    plan_key: "agency",
    name: "DolphinRadar Agency (Monthly · 3,500 Credits)",
    description:
      "3,500 monthly credits ($19.99/mo) for agency teams vetting influencers and monitoring up to 50 public Instagram watchlists at scale.",
    amount_cents: 1999,
    currency: "USD",
    interval: "month",
    credits: 3500,
  },
  {
    product_id: "agency_yearly",
    plan_key: "agency",
    name: "DolphinRadar Agency (Annual · 42,000 Credits)",
    description:
      "42,000 annual credits ($179.88/yr · $14.99/mo) for high-volume agency Instagram audits and client-ready CSV/JSON exports.",
    amount_cents: 17988,
    currency: "USD",
    interval: "year",
    credits: 42000,
  },
];

export const PLAN_DISPLAY_PRICING: Record<string, PlanDisplayPricing> = {
  starter: {
    monthlyDisplay: "$2.49",
    monthlyNumeric: "2.49",
    annualMonthlyDisplay: "$1.99",
    annualMonthlyNumeric: "1.99",
    annualTotalDisplay: "$23.88",
    annualTotalNumeric: "23.88",
  },
  pro: {
    monthlyDisplay: "$7.99",
    monthlyNumeric: "7.99",
    annualMonthlyDisplay: "$5.99",
    annualMonthlyNumeric: "5.99",
    annualTotalDisplay: "$71.88",
    annualTotalNumeric: "71.88",
  },
  agency: {
    monthlyDisplay: "$19.99",
    monthlyNumeric: "19.99",
    annualMonthlyDisplay: "$14.99",
    annualMonthlyNumeric: "14.99",
    annualTotalDisplay: "$179.88",
    annualTotalNumeric: "179.88",
  },
};

export function getPlanDisplayPricing(planId: string | undefined): PlanDisplayPricing | null {
  if (!planId) return null;
  const key = planId.trim().toLowerCase();
  if (key === "pro growth") return PLAN_DISPLAY_PRICING.pro;
  return PLAN_DISPLAY_PRICING[key] || null;
}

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

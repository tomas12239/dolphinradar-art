export interface PaymentProduct {
  product_id: string;
  plan_key: string;
  name: string;
  amount_cents: number;
  currency: string;
  interval: "month" | "year" | "one-time";
  credits: number;
}

export const PAYMENT_CATALOG: PaymentProduct[] = [
  {
    product_id: "starter_monthly",
    plan_key: "starter",
    name: "Starter (Monthly)",
    amount_cents: 1499,
    currency: "USD",
    interval: "month",
    credits: 300,
  },
  {
    product_id: "starter_yearly",
    plan_key: "starter",
    name: "Starter (Annual)",
    amount_cents: 11988,
    currency: "USD",
    interval: "year",
    credits: 3600,
  },
  {
    product_id: "pro_monthly",
    plan_key: "pro",
    name: "Pro Growth (Monthly)",
    amount_cents: 2999,
    currency: "USD",
    interval: "month",
    credits: 1000,
  },
  {
    product_id: "pro_yearly",
    plan_key: "pro",
    name: "Pro Growth (Annual)",
    amount_cents: 23988,
    currency: "USD",
    interval: "year",
    credits: 12000,
  },
  {
    product_id: "agency_monthly",
    plan_key: "agency",
    name: "Agency (Monthly)",
    amount_cents: 7999,
    currency: "USD",
    interval: "month",
    credits: 3500,
  },
  {
    product_id: "agency_yearly",
    plan_key: "agency",
    name: "Agency (Annual)",
    amount_cents: 65988,
    currency: "USD",
    interval: "year",
    credits: 42000,
  },
];

const PLAN_TO_SKUS: Record<string, [string, string]> = {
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

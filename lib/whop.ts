import { createHmac, timingSafeEqual } from "node:crypto";
import whopCatalog from "@/data/whop-product-catalog.json";
import {
  sbInsert,
  sbSelect,
  sbUpdate,
  tableName,
  type SiteCredit,
  type SiteOrder,
  type SiteUser,
} from "@/lib/supabase-rest";
import { ensureTrackedAccountUnlocked } from "@/lib/stripe-fulfillment";

const WHOP_API_BASE = "https://api.whop.com/api/v1";
const WHOP_API_VERSION = "2026-12-09-1";
const WEBHOOK_TOLERANCE_SECONDS = 300;
const ALLOWED_WHOP_HOSTS = new Set(["whop.com", "www.whop.com", "checkout.whop.com"]);

export interface WhopCatalogItem {
  businessProductId: string;
  name: string;
  amount: number;
  currency: string;
  credits: number;
  validMonths: number | null;
  type: "subscription" | "one_time";
  billingPeriod: "monthly" | "yearly" | null;
  whopProductId: string;
  whopPlanId: string;
  purchaseUrl: string;
}

export function getWhopApiKey(): string {
  return (process.env.WHOP_API_KEY || "").trim();
}

export function getWhopAccountId(): string {
  return (process.env.WHOP_COMPANY_ID || whopCatalog.accountId || "").trim();
}

export function getWhopWebhookSecret(): string {
  return (process.env.WHOP_WEBHOOK_SECRET || "").trim();
}

export function getPaymentProjectSlug(): string {
  return (process.env.PAYMENT_PROJECT_SLUG || "dolphinradar").trim().toLowerCase();
}

export function isWhopCheckoutReady(): boolean {
  if (process.env.WHOP_CHECKOUT_ENABLED === "false") return false;
  return Boolean(getWhopApiKey() && getWhopAccountId());
}

export function getWhopCatalogProduct(businessProductId: string): WhopCatalogItem | undefined {
  return (whopCatalog.products as WhopCatalogItem[]).find(
    (item) => item.businessProductId === businessProductId,
  );
}

export function getWhopCatalogByPlanId(whopPlanId: string): WhopCatalogItem | undefined {
  return (whopCatalog.products as WhopCatalogItem[]).find(
    (item) => item.whopPlanId === whopPlanId,
  );
}

export function validateWhopCheckoutUrl(rawUrl: string): string {
  const parsed = new URL(rawUrl);
  if (parsed.protocol !== "https:" || !ALLOWED_WHOP_HOSTS.has(parsed.hostname)) {
    throw new Error("Whop checkout URL failed host allowlist verification");
  }
  return parsed.toString();
}

export function extractWhopMoneyMajor(value: unknown): number | null {
  if (typeof value === "number" && Number.isFinite(value)) return value;
  if (typeof value === "string" && value.trim() !== "") {
    const parsed = Number(value);
    return Number.isFinite(parsed) ? parsed : null;
  }
  if (value && typeof value === "object") {
    const rec = value as Record<string, unknown>;
    if (rec.amount !== undefined) return extractWhopMoneyMajor(rec.amount);
  }
  return null;
}

export function verifyWhopWebhookSignature(
  rawBody: string,
  headers: {
    webhookId: string | null;
    webhookTimestamp: string | null;
    webhookSignature: string | null;
  },
  secret = getWhopWebhookSecret(),
): boolean {
  const { webhookId, webhookTimestamp, webhookSignature } = headers;
  if (!secret || !webhookId || !webhookTimestamp || !webhookSignature) {
    return false;
  }

  const ts = Number(webhookTimestamp);
  if (!Number.isFinite(ts)) return false;
  const nowSec = Math.floor(Date.now() / 1000);
  if (Math.abs(nowSec - ts) > WEBHOOK_TOLERANCE_SECONDS) {
    return false;
  }

  // Standard Webhooks for Whop ws_* secrets MUST use raw UTF-8 bytes of the full secret string.
  const signedPayload = `${webhookId}.${webhookTimestamp}.${rawBody}`;
  const expectedB64 = createHmac("sha256", Buffer.from(secret, "utf8"))
    .update(signedPayload, "utf8")
    .digest("base64");
  const expectedBuf = Buffer.from(expectedB64, "utf8");

  const candidates = webhookSignature
    .split(/\s+/)
    .map((part) => part.trim())
    .filter(Boolean);

  for (const cand of candidates) {
    const [ver, sig] = cand.split(",", 2);
    if (ver !== "v1" || !sig) continue;
    const providedBuf = Buffer.from(sig, "utf8");
    if (providedBuf.length === expectedBuf.length && timingSafeEqual(providedBuf, expectedBuf)) {
      return true;
    }
  }
  return false;
}

export async function createWhopCheckoutSession(input: {
  businessProductId: string;
  orderNo: string;
  userUuid: string;
  isGuest: boolean;
  redirectUrl: string;
  targetHandle?: string;
}): Promise<{
  sessionId: string;
  checkoutUrl: string;
  whopProductId: string;
  whopPlanId: string;
}> {
  const apiKey = getWhopApiKey();
  const accountId = getWhopAccountId();
  if (!apiKey || !accountId) {
    throw new Error("Whop credentials are not configured");
  }
  const catalogItem = getWhopCatalogProduct(input.businessProductId);
  if (!catalogItem) {
    throw new Error(`Whop product is not configured: ${input.businessProductId}`);
  }

  const payload = {
    account_id: accountId,
    variant_id: catalogItem.whopPlanId,
    redirect_url: input.redirectUrl,
    metadata: {
      project: getPaymentProjectSlug(),
      site: "dolphinradar.art",
      orderNo: input.orderNo,
      businessProductId: catalogItem.businessProductId,
      userUuid: input.userUuid,
      isGuest: input.isGuest ? "true" : "false",
      ...(input.targetHandle ? { handle: input.targetHandle } : {}),
    },
  };

  const res = await fetch(`${WHOP_API_BASE}/checkout_configurations`, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${apiKey}`,
      "Content-Type": "application/json",
      Accept: "application/json",
      "Api-Version-Date": WHOP_API_VERSION,
    },
    body: JSON.stringify(payload),
    cache: "no-store",
    signal: AbortSignal.timeout(15_000),
  });

  const text = await res.text();
  if (!res.ok) {
    throw new Error(`Whop checkout configuration failed (${res.status}): ${text.slice(0, 220)}`);
  }

  const json = JSON.parse(text) as {
    id?: string;
    purchase_url?: string;
    url?: string;
  };
  const rawUrl = json.purchase_url || json.url || "";
  if (!rawUrl) {
    throw new Error("Whop checkout configuration did not return purchase_url");
  }

  return {
    sessionId: json.id || `whop_${input.orderNo}`,
    checkoutUrl: validateWhopCheckoutUrl(rawUrl),
    whopProductId: catalogItem.whopProductId,
    whopPlanId: catalogItem.whopPlanId,
  };
}

export interface WhopPaymentData {
  id?: string;
  status?: string;
  substatus?: string;
  paid_at?: string | number | null;
  customer_email?: string | null;
  variant_id?: string | null;
  membership?: { id?: string | null } | null;
  membership_id?: string | null;
  total?: unknown;
  amount_charged?: unknown;
  usd_total?: unknown;
  metadata?: Record<string, unknown> | null;
  checkout_configuration?: { id?: string | null; metadata?: Record<string, unknown> | null } | null;
  payment_instrument?: { display_name?: string | null } | null;
}

export function extractWhopMetadata(data: WhopPaymentData): Record<string, string> {
  const raw = {
    ...(data.checkout_configuration?.metadata || {}),
    ...(data.metadata || {}),
  };
  const out: Record<string, string> = {};
  for (const [k, v] of Object.entries(raw)) {
    if (v !== undefined && v !== null) out[k] = String(v);
  }
  return out;
}

export async function fulfillWhopPaidOrder(
  order: SiteOrder,
  payment: WhopPaymentData,
  eventId?: string,
): Promise<{ order: SiteOrder; newlyFulfilled: boolean }> {
  if (order.status === "paid" || order.status === "refunded") {
    return { order, newlyFulfilled: false };
  }

  const paidMajor =
    extractWhopMoneyMajor(payment.total) ??
    extractWhopMoneyMajor(payment.amount_charged) ??
    extractWhopMoneyMajor(payment.usd_total);
  const expectedMajor = order.amount_cents / 100;
  // Allow tiny tax/FX variance only above expected; never fulfill underpaid orders (> $0.05 shortfall)
  if (paidMajor !== null && paidMajor + 0.05 < expectedMajor) {
    throw new Error(`Whop paid amount ${paidMajor} below expected ${expectedMajor}`);
  }

  const now = new Date().toISOString();
  const buyerEmail =
    typeof payment.customer_email === "string" && payment.customer_email.includes("@")
      ? payment.customer_email.trim().toLowerCase()
      : null;
  const subId = payment.membership?.id || payment.membership_id || null;

  const updatedRows = await sbUpdate<SiteOrder>(
    tableName("orders"),
    `order_no=eq.${encodeURIComponent(order.order_no)}&status=neq.paid&status=neq.refunded`,
    {
      status: "paid",
      payment_provider: "whop",
      provider_transaction_id: payment.id || null,
      provider_event_id: eventId || null,
      sub_id: subId,
      subscription_status: subId ? "active" : null,
      order_type: order.interval === "one-time" ? "one_time" : "subscription",
      paid_email: buyerEmail,
      paid_detail: JSON.stringify({
        whop_payment_id: payment.id || null,
        variant_id: payment.variant_id || null,
        instrument: payment.payment_instrument?.display_name || null,
        paid_major: paidMajor,
      }).slice(0, 1000),
      anyway_status: "paid",
      paid_at: now,
      updated_at: now,
    },
  );

  const updatedOrder = updatedRows[0];
  if (!updatedOrder) {
    const fresh = await sbSelect<SiteOrder>(
      tableName("orders"),
      `order_no=eq.${encodeURIComponent(order.order_no)}&select=*&limit=1`,
    );
    return { order: fresh[0] || order, newlyFulfilled: false };
  }

  if (order.credits > 0) {
    const insertedCredits = await sbInsert<SiteCredit>(
      tableName("credits"),
      {
        trans_no: `order_${order.order_no}`,
        user_uuid: order.user_uuid,
        trans_type: "plan_purchase",
        credits: order.credits,
        order_no: order.order_no,
        created_at: now,
      },
      "resolution=ignore-duplicates,return=representation",
    );

    if (insertedCredits.length > 0) {
      const users = await sbSelect<SiteUser>(
        tableName("users"),
        `uuid=eq.${encodeURIComponent(order.user_uuid)}&select=uuid,credits_balance,signin_provider,email&limit=1`,
      );
      const user = users[0];
      const currentBalance = user?.credits_balance ?? 0;
      await sbUpdate(
        tableName("users"),
        `uuid=eq.${encodeURIComponent(order.user_uuid)}`,
        {
          credits_balance: currentBalance + order.credits,
          plan_id: order.product_id,
          updated_at: now,
        },
      );
      // Best-effort persist real checkout email for guest users only if no collision exists
      if (buyerEmail && user?.signin_provider === "guest" && user.email.endsWith("@guest.dolphinradar.art")) {
        try {
          const collision = await sbSelect<SiteUser>(
            tableName("users"),
            `email=eq.${encodeURIComponent(buyerEmail)}&select=uuid&limit=1`,
          );
          if (collision.length === 0) {
            await sbUpdate(
              tableName("users"),
              `uuid=eq.${encodeURIComponent(order.user_uuid)}`,
              { email: buyerEmail, updated_at: now },
            );
          }
        } catch {
          // Non-fatal: paid credits are already saved
        }
      }
    }
  }

  let targetHandle = order.target_handle || null;
  if (!targetHandle && typeof order.order_detail === "string" && order.order_detail.trim().startsWith("{")) {
    try {
      const parsed = JSON.parse(order.order_detail) as { target_handle?: string };
      if (parsed.target_handle) targetHandle = parsed.target_handle;
    } catch {}
  }
  await ensureTrackedAccountUnlocked(order.user_uuid, targetHandle, now);

  return { order: updatedOrder, newlyFulfilled: true };
}

export async function reconcilePendingWhopOrder(
  order: SiteOrder,
): Promise<{ order: SiteOrder; reconciled: boolean }> {
  const apiKey = getWhopApiKey();
  const accountId = getWhopAccountId();
  if (!apiKey || !accountId) return { order, reconciled: false };

  const res = await fetch(
    `${WHOP_API_BASE}/payments?account_id=${encodeURIComponent(accountId)}&first=25`,
    {
      headers: {
        Authorization: `Bearer ${apiKey}`,
        Accept: "application/json",
        "Api-Version-Date": WHOP_API_VERSION,
      },
      cache: "no-store",
      signal: AbortSignal.timeout(10_000),
    },
  );
  if (!res.ok) return { order, reconciled: false };

  const json = (await res.json()) as { data?: WhopPaymentData[] };
  const payments = json.data || [];
  const matched = payments.find((p) => {
    const status = String(p.status || "").toLowerCase();
    const substatus = String(p.substatus || "").toLowerCase();
    const isPaid = status === "paid" || status === "succeeded" || substatus === "succeeded";
    if (!isPaid) return false;
    const meta = extractWhopMetadata(p);
    return meta.orderNo === order.order_no;
  });

  if (!matched) return { order, reconciled: false };
  const fulfilled = await fulfillWhopPaidOrder(order, matched, matched.id ? `reconcile_${matched.id}` : undefined);
  return { order: fulfilled.order, reconciled: fulfilled.newlyFulfilled };
}

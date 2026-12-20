const STRIPE_API_BASE = "https://api.stripe.com";
export const STRIPE_API_VERSION = "2025-10-29.clover";
export const DOLPHINRADAR_SITE_KEY = "dolphinradar";
export const DOLPHINRADAR_BRAND_NAME = "DolphinRadar";
export const DOLPHINRADAR_BRAND_COLOR = "#635bff";

export function getStripeSecretKey(): string {
  return (
    process.env.STRIPE_SECRET_KEY ||
    process.env.STRIPE_PRIVATE_KEY ||
    ""
  ).trim();
}

export function isStripeCheckoutReady(): boolean {
  return getStripeSecretKey().startsWith("sk_");
}

export function sanitizeCustomerEmailForStripe(raw?: string | null): string | undefined {
  if (!raw || typeof raw !== "string") return undefined;
  const email = raw.trim().toLowerCase();
  if (!email || email.length > 254) return undefined;
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) return undefined;
  const [localPart, domain] = email.split("@");
  if (!localPart || !domain) return undefined;
  if (
    localPart.startsWith("g_") ||
    localPart.startsWith("guest_") ||
    localPart.startsWith("guest-") ||
    domain.startsWith("guest.") ||
    domain.endsWith(".invalid") ||
    domain.endsWith(".local") ||
    domain.endsWith(".example")
  ) {
    return undefined;
  }
  return email;
}

export function trustedStripeCheckoutUrl(raw?: string | null): string | null {
  if (!raw || typeof raw !== "string") return null;
  try {
    const parsed = new URL(raw.trim());
    if (parsed.protocol !== "https:") return null;
    if (parsed.hostname !== "checkout.stripe.com") return null;
    return parsed.toString();
  } catch {
    return null;
  }
}

function encodeStripeForm(
  params: Record<string, string | number | boolean | undefined | null>,
): string {
  const out = new URLSearchParams();
  for (const [k, v] of Object.entries(params)) {
    if (v === undefined || v === null || v === "") continue;
    out.append(k, String(v));
  }
  return out.toString();
}

async function stripeApiRequest<T>(params: {
  secretKey: string;
  method: "GET" | "POST";
  path: string;
  form?: Record<string, string | number | boolean | undefined | null>;
  idempotencyKey?: string;
  timeoutMs?: number;
}): Promise<T> {
  const headers: Record<string, string> = {
    Authorization: `Bearer ${params.secretKey.trim()}`,
    Accept: "application/json",
    "Stripe-Version": STRIPE_API_VERSION,
  };
  let body: string | undefined;
  if (params.method === "POST") {
    headers["Content-Type"] = "application/x-www-form-urlencoded";
    body = encodeStripeForm(params.form || {});
    if (params.idempotencyKey) {
      headers["Idempotency-Key"] = params.idempotencyKey;
    }
  }
  const res = await fetch(`${STRIPE_API_BASE}${params.path}`, {
    method: params.method,
    headers,
    body,
    signal: AbortSignal.timeout(params.timeoutMs ?? 15_000),
  });
  const text = await res.text();
  let parsed: T & { error?: { message?: string; type?: string; code?: string } };
  try {
    parsed = (text ? JSON.parse(text) : {}) as typeof parsed;
  } catch {
    throw new Error(`Stripe returned HTTP ${res.status}`);
  }
  if (!res.ok || parsed?.error) {
    const msg = parsed?.error?.message || `Stripe checkout error (HTTP ${res.status})`;
    const err = new Error(msg) as Error & { status?: number; code?: string };
    err.status = res.status;
    err.code = parsed?.error?.code;
    throw err;
  }
  return parsed;
}

export async function createStripeCheckoutSession(params: {
  secretKey: string;
  orderNo: string;
  userUuid: string;
  productId: string;
  productName: string;
  productDescription: string;
  credits: number;
  amountCents: number;
  currency?: string;
  customerEmail?: string | null;
  targetHandle?: string | null;
  successUrl: string;
  cancelUrl: string;
}): Promise<{ sessionId: string; checkoutUrl: string }> {
  const currency = (params.currency || "usd").toLowerCase();
  const safeEmail = sanitizeCustomerEmailForStripe(params.customerEmail);

  const sharedMeta: Record<string, string> = {
    project: DOLPHINRADAR_SITE_KEY,
    site: "www.dolphinradar.art",
    site_key: DOLPHINRADAR_SITE_KEY,
    order_id: params.orderNo,
    order_no: params.orderNo,
    user_id: params.userUuid,
    pack_id: params.productId,
    credits: String(params.credits),
  };
  if (params.targetHandle) {
    sharedMeta.target_handle = params.targetHandle.slice(0, 40);
  }

  const form: Record<string, string | number | boolean | undefined> = {
    mode: "payment",
    currency,
    "line_items[0][quantity]": 1,
    "line_items[0][price_data][currency]": currency,
    "line_items[0][price_data][unit_amount]": Math.round(params.amountCents),
    "line_items[0][price_data][product_data][name]": params.productName.slice(0, 180),
    "line_items[0][price_data][product_data][description]": params.productDescription.slice(0, 300),
    "adaptive_pricing[enabled]": "true",
    "branding_settings[display_name]": DOLPHINRADAR_BRAND_NAME,
    "branding_settings[button_color]": DOLPHINRADAR_BRAND_COLOR,
    "custom_text[submit][message]": "Instant delivery to your DolphinRadar workspace. 100% anonymous — no Instagram login required.",
    customer_creation: "always",
    billing_address_collection: "auto",
    client_reference_id: params.orderNo,
    success_url: params.successUrl,
    cancel_url: params.cancelUrl,
    "payment_intent_data[description]": params.productName.slice(0, 180),
    "payment_intent_data[statement_descriptor_suffix]": "DOLPHINRADAR",
  };

  for (const [k, v] of Object.entries(sharedMeta)) {
    form[`metadata[${k}]`] = v;
    form[`payment_intent_data[metadata][${k}]`] = v;
  }
  if (safeEmail) {
    form.customer_email = safeEmail;
  }

  const session = await stripeApiRequest<{ id?: string; url?: string }>({
    secretKey: params.secretKey,
    method: "POST",
    path: "/v1/checkout/sessions",
    form,
    idempotencyKey: `dolphinradar-stripe-cs-${params.orderNo}`,
    timeoutMs: 15_000,
  });

  const checkoutUrl = trustedStripeCheckoutUrl(session.url);
  if (!session.id || !session.id.startsWith("cs_") || !checkoutUrl) {
    throw new Error("Stripe returned an invalid checkout session URL.");
  }
  return { sessionId: session.id, checkoutUrl };
}

interface StripeChargeLite {
  id?: string;
  refunded?: boolean;
  amount_refunded?: number;
  billing_details?: { email?: string | null } | null;
}

interface StripePaymentIntentLite {
  id?: string;
  status?: string;
  receipt_email?: string | null;
  latest_charge?: string | StripeChargeLite | null;
}

export interface StripeCheckoutSessionObject {
  id?: string;
  status?: string;
  payment_status?: string;
  amount_total?: number | null;
  amount_subtotal?: number | null;
  currency?: string | null;
  currency_conversion?: {
    source_currency?: string | null;
    amount_total?: number | null;
    amount_subtotal?: number | null;
  } | null;
  customer_email?: string | null;
  customer_details?: { email?: string | null } | null;
  client_reference_id?: string | null;
  metadata?: Record<string, string>;
  payment_intent?: string | StripePaymentIntentLite | null;
}

export function evaluateStripeSessionPaid(params: {
  session: StripeCheckoutSessionObject;
  expectedOrderNo: string;
  expectedSiteKey?: string;
  expectedAmountCents: number;
  expectedCurrency?: string;
}):
  | {
      paid: true;
      expired: false;
      sessionId: string;
      paymentIntentId: string;
      amountCents: number;
      customerEmail: string | null;
      metadata: Record<string, string>;
    }
  | { paid: false; expired: boolean; reason: string } {
  const sess = params.session;
  if (!sess?.id) {
    return { paid: false, expired: false, reason: "missing_session" };
  }
  const meta = sess.metadata || {};
  const matchedOrderId = (
    meta.order_id ||
    meta.order_no ||
    sess.client_reference_id ||
    ""
  ).trim();
  if (!matchedOrderId || matchedOrderId !== params.expectedOrderNo) {
    return { paid: false, expired: false, reason: "order_id_mismatch" };
  }
  if (params.expectedSiteKey && meta.site_key && meta.site_key !== params.expectedSiteKey) {
    return { paid: false, expired: false, reason: "site_key_mismatch" };
  }
  if (sess.status === "expired") {
    return { paid: false, expired: true, reason: "session_expired" };
  }
  const piObj = typeof sess.payment_intent === "object" ? sess.payment_intent : null;
  const piId =
    typeof sess.payment_intent === "string"
      ? sess.payment_intent
      : piObj?.id || sess.id;
  const latestCharge =
    piObj && typeof piObj.latest_charge === "object" ? piObj.latest_charge : null;
  if (latestCharge?.refunded || Number(latestCharge?.amount_refunded || 0) > 0) {
    return { paid: false, expired: false, reason: "charge_refunded" };
  }
  if (sess.payment_status !== "paid") {
    return {
      paid: false,
      expired: false,
      reason: `payment_status_${sess.payment_status || "unpaid"}`,
    };
  }

  const expectedCur = (params.expectedCurrency || "USD").toUpperCase();
  const minAmount = Math.max(1, Math.round(params.expectedAmountCents));
  const conv = sess.currency_conversion;
  let verifiedAmountCents = 0;

  if (conv?.source_currency) {
    const srcCur = conv.source_currency.toUpperCase();
    const srcAmt =
      typeof conv.amount_subtotal === "number"
        ? conv.amount_subtotal
        : conv.amount_total ?? 0;
    if (srcCur !== expectedCur || srcAmt < minAmount) {
      return { paid: false, expired: false, reason: "adaptive_amount_mismatch" };
    }
    verifiedAmountCents = srcAmt;
  } else {
    const paidCur = (sess.currency || "").toUpperCase();
    const paidAmt = typeof sess.amount_total === "number" ? sess.amount_total : 0;
    if (paidCur !== expectedCur || paidAmt < minAmount) {
      return { paid: false, expired: false, reason: "amount_mismatch" };
    }
    verifiedAmountCents = paidAmt;
  }

  const customerEmail =
    sanitizeCustomerEmailForStripe(sess.customer_details?.email) ||
    sanitizeCustomerEmailForStripe(sess.customer_email) ||
    sanitizeCustomerEmailForStripe(latestCharge?.billing_details?.email) ||
    sanitizeCustomerEmailForStripe(piObj?.receipt_email) ||
    null;

  return {
    paid: true,
    expired: false,
    sessionId: sess.id,
    paymentIntentId: piId,
    amountCents: verifiedAmountCents,
    customerEmail,
    metadata: meta,
  };
}

export async function verifyStripeCheckoutSessionPaid(params: {
  secretKey: string;
  sessionId: string;
  expectedOrderNo: string;
  expectedSiteKey?: string;
  expectedAmountCents: number;
  expectedCurrency?: string;
}) {
  if (!params.sessionId || !params.sessionId.startsWith("cs_")) {
    return { paid: false as const, expired: false, reason: "invalid_session_id" };
  }
  try {
    const session = await stripeApiRequest<StripeCheckoutSessionObject>({
      secretKey: params.secretKey,
      method: "GET",
      path: `/v1/checkout/sessions/${encodeURIComponent(params.sessionId)}?expand[]=payment_intent.latest_charge`,
      timeoutMs: 8_000,
    });
    return evaluateStripeSessionPaid({
      session,
      expectedOrderNo: params.expectedOrderNo,
      expectedSiteKey: params.expectedSiteKey,
      expectedAmountCents: params.expectedAmountCents,
      expectedCurrency: params.expectedCurrency,
    });
  } catch {
    return { paid: false as const, expired: false, reason: "stripe_fetch_error" };
  }
}

export function parseStripeSignatureHeader(
  header: string,
): { t: string; timestampSec: number; v1: string[] } | null {
  if (!header || typeof header !== "string") return null;
  let t = "";
  const v1: string[] = [];
  for (const part of header.split(",")) {
    const eq = part.indexOf("=");
    if (eq <= 0) continue;
    const k = part.slice(0, eq).trim();
    const v = part.slice(eq + 1).trim();
    if (k === "t" && /^\d{9,12}$/.test(v)) {
      t = v;
    } else if (k === "v1" && /^[a-f0-9]{64}$/i.test(v)) {
      v1.push(v.toLowerCase());
    }
  }
  if (!t || v1.length === 0) return null;
  const timestampSec = Number(t);
  if (!Number.isFinite(timestampSec)) return null;
  return { t, timestampSec, v1 };
}

function constantTimeHexEqual(a: string, b: string): boolean {
  if (a.length !== b.length) return false;
  let diff = 0;
  for (let i = 0; i < a.length; i += 1) {
    diff |= a.charCodeAt(i) ^ b.charCodeAt(i);
  }
  return diff === 0;
}

export async function verifyStripeWebhookHmac(params: {
  rawPayload: string;
  signatureHeader: string | null;
  webhookSecret?: string | null;
  nowSec?: number;
}): Promise<{ valid: true } | { valid: false; status: number; reason: string }> {
  const secret = (params.webhookSecret || "").trim();
  if (!secret) {
    return { valid: false, status: 503, reason: "stripe_webhook_secret_not_configured" };
  }
  const parsed = parseStripeSignatureHeader(params.signatureHeader || "");
  if (!parsed) {
    return { valid: false, status: 400, reason: "missing_or_malformed_stripe_signature" };
  }
  const nowSec = params.nowSec ?? Math.floor(Date.now() / 1000);
  if (Math.abs(nowSec - parsed.timestampSec) > 300) {
    return { valid: false, status: 400, reason: "stale_stripe_webhook_timestamp" };
  }
  try {
    const key = await crypto.subtle.importKey(
      "raw",
      new TextEncoder().encode(secret),
      { name: "HMAC", hash: "SHA-256" },
      false,
      ["sign"],
    );
    const sigBuf = await crypto.subtle.sign(
      "HMAC",
      key,
      new TextEncoder().encode(`${parsed.t}.${params.rawPayload}`),
    );
    const expectedHex = Array.from(new Uint8Array(sigBuf), (b) =>
      b.toString(16).padStart(2, "0"),
    ).join("");
    const matched = parsed.v1.some((candidate) =>
      constantTimeHexEqual(candidate, expectedHex),
    );
    if (!matched) {
      return { valid: false, status: 401, reason: "invalid_stripe_signature" };
    }
    return { valid: true };
  } catch {
    return { valid: false, status: 401, reason: "stripe_signature_verify_error" };
  }
}

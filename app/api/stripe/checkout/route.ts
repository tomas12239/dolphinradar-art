export const runtime = "nodejs";

import { NextResponse } from "next/server";
import { randomBytes } from "node:crypto";
import {
  createAnonymousGuestUser,
  createGuestRecoveryToken,
  createSessionToken,
  getCurrentUser,
  resolveAppOrigin,
  SESSION_COOKIE_NAME,
  sessionCookieOptions,
} from "@/lib/auth-session";
import { getPaymentProduct } from "@/lib/payment-catalog";
import {
  createStripeCheckoutSession,
  getStripeSecretKey,
  isStripeCheckoutReady,
} from "@/lib/stripe-protocol";
import { normalizeInstagramHandle } from "@/lib/instagram-live";
import { DEFAULT_LOCALE, isLocale, localizePath } from "@/i18n/config";
import {
  isSupabaseConfigured,
  sbInsert,
  sbUpdate,
  tableName,
} from "@/lib/supabase-rest";

function makeOrderNo(): string {
  const stamp = Date.now().toString(36).toUpperCase();
  const rand = randomBytes(4).toString("hex").toUpperCase();
  return `ORD_${stamp}_${rand}`;
}

function resolveSafePublicOrigin(req: Request): string {
  const resolved = resolveAppOrigin(req);
  if (
    resolved.includes("localhost") ||
    resolved.includes("127.0.0.1") ||
    resolved.includes("ngrok")
  ) {
    return "https://www.dolphinradar.art";
  }
  return resolved;
}

export async function POST(req: Request) {
  let createdOrderNo: string | undefined;
  try {
    if (!isStripeCheckoutReady()) {
      return Response.json(
        { code: 503, message: "Checkout is temporarily unavailable. Please retry shortly." },
        { status: 503 },
      );
    }

    let user = await getCurrentUser();
    let newlyMintedGuestSessionToken: string | null = null;
    if (!user) {
      user = await createAnonymousGuestUser();
      newlyMintedGuestSessionToken = createSessionToken(user);
    }
    const isGuestUser = user.signin_provider === "guest";

    const body = (await req.json().catch(() => ({}))) as {
      product_id?: string;
      checkout_attempt_id?: string;
      locale?: string;
      target_handle?: string;
      handle?: string;
    };
    const locale = isLocale(body.locale) ? body.locale : DEFAULT_LOCALE;
    const productId = typeof body.product_id === "string" ? body.product_id.trim() : "";
    const product = getPaymentProduct(productId);
    if (!product) {
      return Response.json({ code: 400, message: "Invalid product_id" }, { status: 400 });
    }

    const targetHandle = normalizeInstagramHandle(body.target_handle || body.handle || "");
    const attemptId =
      typeof body.checkout_attempt_id === "string" &&
      /^[A-Za-z0-9_-]{8,80}$/.test(body.checkout_attempt_id.trim())
        ? body.checkout_attempt_id.trim()
        : `att_${randomBytes(12).toString("hex")}`;

    const orderNo = makeOrderNo();
    const now = new Date().toISOString();
    const origin = resolveSafePublicOrigin(req);
    const cookieOrigin = resolveAppOrigin(req);

    if (isSupabaseConfigured()) {
      await sbInsert(tableName("orders"), {
        order_no: orderNo,
        user_uuid: user.uuid,
        user_email: user.email,
        product_id: product.product_id,
        product_name: product.name,
        amount_cents: product.amount_cents,
        currency: product.currency,
        interval: product.interval,
        credits: product.credits,
        status: "created",
        provider: "stripe",
        payment_provider: "stripe",
        order_type: product.interval === "one-time" ? "one_time" : "subscription",
        target_handle: targetHandle || null,
        checkout_attempt_id: attemptId,
        anyway_status: "creating",
        created_at: now,
        updated_at: now,
      });
      createdOrderNo = orderNo;
    }

    const recoveryToken = isGuestUser
      ? createGuestRecoveryToken(user.uuid, orderNo)
      : null;

    const successPath = localizePath(`/pay-success/${orderNo}`, locale);
    const successParams = new URLSearchParams();
    if (recoveryToken) successParams.set("rt", recoveryToken);
    if (targetHandle) successParams.set("handle", targetHandle);
    const successUrl = `${origin}${successPath}${successParams.toString() ? `?${successParams.toString()}` : ""}`;

    const cancelPath = targetHandle
      ? `${localizePath("/sample-report", locale)}?handle=${encodeURIComponent(targetHandle)}&canceled=1`
      : `${localizePath("/pricing", locale)}?canceled=1`;
    const cancelUrl = `${origin}${cancelPath}`;

    const productDisplayName = targetHandle
      ? `${product.name} — Unlock @${targetHandle}`
      : product.name;

    const session = await createStripeCheckoutSession({
      secretKey: getStripeSecretKey(),
      orderNo,
      userUuid: user.uuid,
      productId: product.product_id,
      productName: productDisplayName,
      productDescription: product.description,
      credits: product.credits,
      amountCents: product.amount_cents,
      currency: product.currency,
      customerEmail: isGuestUser ? null : user.email,
      targetHandle: targetHandle || null,
      successUrl,
      cancelUrl,
    });

    if (isSupabaseConfigured() && createdOrderNo) {
      await sbUpdate(
        tableName("orders"),
        `order_no=eq.${encodeURIComponent(createdOrderNo)}`,
        {
          provider: "stripe",
          stripe_session_id: session.sessionId,
          anyway_status: "ready",
          checkout_url: session.checkoutUrl,
          error_message: null,
          updated_at: new Date().toISOString(),
        },
      ).catch(() => {});
    }

    const res = NextResponse.json(
      {
        code: 0,
        data: {
          order_no: orderNo,
          checkout_url: session.checkoutUrl,
          provider: "stripe",
        },
      },
      { status: 200, headers: { "Cache-Control": "no-store" } },
    );

    if (newlyMintedGuestSessionToken) {
      res.cookies.set(
        SESSION_COOKIE_NAME,
        newlyMintedGuestSessionToken,
        sessionCookieOptions(cookieOrigin),
      );
    }
    return res;
  } catch (err) {
    const message =
      err instanceof Error ? err.message : "Checkout session could not be started";
    if (createdOrderNo && isSupabaseConfigured()) {
      await sbUpdate(
        tableName("orders"),
        `order_no=eq.${encodeURIComponent(createdOrderNo)}`,
        {
          anyway_status: "failed",
          error_message: message.slice(0, 500),
          updated_at: new Date().toISOString(),
        },
      ).catch(() => {});
    }
    console.error("[Stripe][Checkout] error:", message);
    return Response.json(
      { code: 500, message: "Checkout session could not be started. Please try again." },
      { status: 500 },
    );
  }
}

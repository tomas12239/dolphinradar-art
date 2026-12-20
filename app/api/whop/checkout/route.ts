export const runtime = "nodejs";

import { NextResponse } from "next/server";
import { randomBytes } from "node:crypto";
import {
  createWhopCheckoutSession,
  getWhopCatalogProduct,
  isWhopCheckoutReady,
} from "@/lib/whop";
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
import { isStripeCheckoutReady } from "@/lib/stripe-protocol";
import { POST as stripeCheckoutPost } from "@/app/api/stripe/checkout/route";
import { DEFAULT_LOCALE, isLocale, localizePath } from "@/i18n/config";
import { normalizeInstagramHandle } from "@/lib/instagram-live";
import {
  sbInsert,
  sbSelect,
  sbUpdate,
  tableName,
  type SiteOrder,
} from "@/lib/supabase-rest";

function makeOrderNo(): string {
  const stamp = Date.now().toString(36).toUpperCase();
  const rand = randomBytes(4).toString("hex").toUpperCase();
  return `ORD_${stamp}_${rand}`;
}

export async function POST(req: Request) {
  let createdOrderNo: string | undefined;
  try {
    if (!isWhopCheckoutReady()) {
      return Response.json(
        { code: 503, message: "Checkout is currently unavailable" },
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
      handle?: string;
      target_handle?: string;
    };
    const locale = isLocale(body.locale) ? body.locale : DEFAULT_LOCALE;
    const productId = typeof body.product_id === "string" ? body.product_id.trim() : "";
    const targetHandle = normalizeInstagramHandle(body.target_handle || body.handle || "");

    const product = getPaymentProduct(productId);
    const whopProduct = getWhopCatalogProduct(productId);
    if (!product) {
      return Response.json({ code: 400, message: "Invalid product_id" }, { status: 400 });
    }
    if (!whopProduct) {
      if (isStripeCheckoutReady()) {
        const delegatedReq = new Request(req.url, {
          method: "POST",
          headers: req.headers,
          body: JSON.stringify(body),
        });
        return stripeCheckoutPost(delegatedReq);
      }
      return Response.json({ code: 400, message: "Invalid product_id" }, { status: 400 });
    }

    const attemptId =
      typeof body.checkout_attempt_id === "string" &&
      /^[A-Za-z0-9_-]{8,80}$/.test(body.checkout_attempt_id.trim())
        ? body.checkout_attempt_id.trim()
        : `att_${randomBytes(12).toString("hex")}`;

    const existing = await sbSelect<SiteOrder>(
      tableName("orders"),
      `user_uuid=eq.${encodeURIComponent(user.uuid)}&checkout_attempt_id=eq.${encodeURIComponent(attemptId)}&select=order_no&limit=1`,
    );
    let effectiveAttemptId = attemptId;
    if (existing[0]) {
      effectiveAttemptId = `${attemptId.slice(0, 52)}_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 6)}`;
    }

    const orderNo = makeOrderNo();
    createdOrderNo = orderNo;
    const now = new Date().toISOString();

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
      provider: "whop",
      payment_provider: "whop",
      target_handle: targetHandle || null,
      order_type: product.interval === "one-time" ? "one_time" : "subscription",
      checkout_attempt_id: effectiveAttemptId,
      anyway_status: "creating",
      created_at: now,
      updated_at: now,
    });

    const rawOrigin = resolveAppOrigin(req);
    const baseUrl =
      rawOrigin.includes("localhost") || rawOrigin.includes("127.0.0.1") || rawOrigin.includes("ngrok")
        ? "https://www.dolphinradar.art"
        : rawOrigin;
    const params = new URLSearchParams();
    if (isGuestUser) {
      params.set("rt", createGuestRecoveryToken(user.uuid, orderNo));
    }
    if (targetHandle) {
      params.set("handle", targetHandle);
    }
    const qs = params.toString();
    const redirectUrl = `${baseUrl}${localizePath(`/pay-success/${encodeURIComponent(orderNo)}`, locale)}${qs ? `?${qs}` : ""}`;

    const session = await createWhopCheckoutSession({
      businessProductId: product.product_id,
      orderNo,
      userUuid: user.uuid,
      isGuest: isGuestUser,
      redirectUrl,
      targetHandle: targetHandle || undefined,
    });

    await sbUpdate(
      tableName("orders"),
      `order_no=eq.${encodeURIComponent(orderNo)}`,
      {
        checkout_url: session.checkoutUrl,
        anyway_status: "ready",
        order_detail: JSON.stringify({
          provider: "whop",
          whop_session_id: session.sessionId,
          whop_product_id: session.whopProductId,
          whop_plan_id: session.whopPlanId,
          target_handle: targetHandle || null,
        }),
        updated_at: new Date().toISOString(),
      },
    );

    const res = NextResponse.json(
      {
        code: 0,
        data: {
          order_no: orderNo,
          session_id: session.sessionId,
          checkout_url: session.checkoutUrl,
          provider: "whop",
          is_guest: isGuestUser,
        },
      },
      { status: 200 },
    );
    if (newlyMintedGuestSessionToken) {
      res.cookies.set(
        SESSION_COOKIE_NAME,
        newlyMintedGuestSessionToken,
        sessionCookieOptions(baseUrl),
      );
    }
    return res;
  } catch (err) {
    const message = err instanceof Error ? err.message : "Checkout failed";
    console.error("[Whop][Checkout] failed:", message);
    if (createdOrderNo) {
      try {
        await sbUpdate(
          tableName("orders"),
          `order_no=eq.${encodeURIComponent(createdOrderNo)}`,
          {
            anyway_status: "failed",
            error_message: message.slice(0, 240),
            updated_at: new Date().toISOString(),
          },
        );
      } catch {
        // Best-effort failure marker.
      }
    }
    return Response.json(
      { code: 502, message: "Checkout session could not be started" },
      { status: 502 },
    );
  }
}

export const runtime = "nodejs";

import { NextResponse } from "next/server";
import { randomBytes } from "node:crypto";
import { createAnywayCheckoutSession, isAnywayCheckoutReady } from "@/lib/anyway";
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
import { DEFAULT_LOCALE, isLocale, localizePath } from "@/i18n/config";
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
    if (!isAnywayCheckoutReady()) {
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
    };
    const locale = isLocale(body.locale) ? body.locale : DEFAULT_LOCALE;
    const productId = typeof body.product_id === "string" ? body.product_id.trim() : "";
    const product = getPaymentProduct(productId);
    if (!product) {
      return Response.json({ code: 400, message: "Invalid product_id" }, { status: 400 });
    }

    const attemptId =
      typeof body.checkout_attempt_id === "string" &&
      /^[A-Za-z0-9_-]{8,80}$/.test(body.checkout_attempt_id.trim())
        ? body.checkout_attempt_id.trim()
        : `att_${randomBytes(12).toString("hex")}`;

    const existing = await sbSelect<SiteOrder>(
      tableName("orders"),
      `user_uuid=eq.${encodeURIComponent(user.uuid)}&checkout_attempt_id=eq.${encodeURIComponent(attemptId)}&select=*&limit=1`,
    );
    let effectiveAttemptId = attemptId;
    if (existing[0]) {
      const existingAgeMs = Number.isFinite(Date.parse(existing[0].created_at || ""))
        ? Date.now() - Date.parse(existing[0].created_at || "")
        : Infinity;
      const isFreshSameProduct =
        existing[0].status === "created" &&
        existing[0].product_id === product.product_id &&
        existing[0].anyway_status !== "failed" &&
        existingAgeMs < 20 * 60 * 1000;
      if (isFreshSameProduct && existing[0].checkout_url) {
        return Response.json(
          {
            code: 0,
            data: {
              order_no: existing[0].order_no,
              session_id: existing[0].anyway_checkout_session_id || existing[0].order_no,
              checkout_url: existing[0].checkout_url,
            },
          },
          { status: 200 },
        );
      }
      if (existing[0].status === "paid") {
        return Response.json({ code: 409, message: "Order already paid" }, { status: 409 });
      }
      // Stale (>20m), failed, or plan switched: rotate attemptId to mint a fresh checkout session!
      effectiveAttemptId = `${attemptId.slice(0, 62)}_${Date.now().toString(36)}`;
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
      checkout_attempt_id: effectiveAttemptId,
      anyway_status: "creating",
      created_at: now,
      updated_at: now,
    });

    const baseUrl = resolveAppOrigin(req);
    const successUrl = `${baseUrl}${localizePath(`/pay-success/${encodeURIComponent(orderNo)}`, locale)}`;
    const cancelUrl = `${baseUrl}${localizePath("/pricing", locale)}`;

    const { product: anywayProduct, sessionId, checkoutUrl } =
      await createAnywayCheckoutSession({
        localProductId: product.product_id,
        orderNo,
        userUuid: user.uuid,
        customerEmail: user.email,
        amountCents: product.amount_cents,
        currency: product.currency,
        interval: product.interval,
        successUrl,
        cancelUrl,
        checkoutAttemptId: effectiveAttemptId,
      });

    await sbUpdate(
      tableName("orders"),
      `order_no=eq.${encodeURIComponent(orderNo)}`,
      {
        anyway_product_id: anywayProduct.productId,
        anyway_checkout_session_id: sessionId,
        checkout_url: checkoutUrl,
        anyway_status: "ready",
        updated_at: new Date().toISOString(),
      },
    );

    const res = NextResponse.json(
      {
        code: 0,
        data: {
          order_no: orderNo,
          session_id: sessionId,
          checkout_url: checkoutUrl,
          is_guest: isGuestUser,
        },
      },
      { status: 200 },
    );
    if (newlyMintedGuestSessionToken) {
      res.cookies.set(SESSION_COOKIE_NAME, newlyMintedGuestSessionToken, sessionCookieOptions(baseUrl));
    }
    return res;
  } catch (err) {
    const message = err instanceof Error ? err.message : "Checkout failed";
    console.error("[Anyway][Checkout] failed:", message);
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
        // Best-effort failure marker; never fall back to fixed payment link.
      }
    }
    return Response.json(
      { code: 502, message: "Checkout session could not be started" },
      { status: 502 },
    );
  }
}

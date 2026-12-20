"use client";

import React, { useRef, useState } from "react";
import { DEFAULT_LOCALE, localizePath, type Locale } from "@/i18n/config";
import { trackEvent } from "@/lib/analytics";

interface CheckoutButtonProps {
  productId: string;
  label: string;
  locale?: Locale;
  provider?: "stripe" | "whop";
  variant?: "button" | "link";
  targetHandle?: string;
  sublabel?: string;
  loadingLabel?: string;
  errorFallback?: string;
  failedFallback?: string;
  className?: string;
  style?: React.CSSProperties;
}

export function CheckoutButton({
  productId,
  label,
  locale = DEFAULT_LOCALE,
  provider = "stripe",
  variant = "button",
  targetHandle,
  sublabel = "Apple Pay · Google Pay · Card · Secure Stripe",
  loadingLabel = "Opening secure checkout...",
  errorFallback = "Unable to start checkout session. Please try again.",
  failedFallback = "Checkout failed. Please try again.",
  className,
  style,
}: CheckoutButtonProps) {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const submittingRef = useRef(false);
  const alertRef = useRef<HTMLDivElement | null>(null);

  async function requestCheckout(
    endpoint: string,
    payloadBody: Record<string, string>,
  ): Promise<{ ok: boolean; status: number; checkoutUrl?: string; message?: string }> {
    const res = await fetch(endpoint, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payloadBody),
    });
    const payload = (await res.json().catch(() => ({}))) as {
      code?: number;
      message?: string;
      data?: { checkout_url?: string };
    };
    return {
      ok: res.ok && Boolean(payload.data?.checkout_url),
      status: res.status,
      checkoutUrl: payload.data?.checkout_url,
      message: payload.message,
    };
  }

  async function handleCheckout() {
    if (submittingRef.current || loading) return;
    submittingRef.current = true;
    setLoading(true);
    setError(null);

    const effectiveHandle =
      targetHandle ||
      (typeof window !== "undefined"
        ? new URLSearchParams(window.location.search).get("handle") || ""
        : "");

    trackEvent("begin_checkout", {
      provider,
      product_id: productId,
      locale,
      handle: effectiveHandle,
    });

    try {
      const attemptId =
        typeof crypto !== "undefined" && typeof crypto.randomUUID === "function"
          ? crypto.randomUUID()
          : `att_${Date.now()}_${Math.random().toString(36).slice(2, 10)}`;

      const bodyPayload: Record<string, string> = {
        product_id: productId,
        checkout_attempt_id: attemptId,
        locale,
      };
      if (effectiveHandle) {
        bodyPayload.target_handle = effectiveHandle;
        bodyPayload.handle = effectiveHandle;
      }

      const primaryEndpoint =
        provider === "whop" ? "/api/whop/checkout" : "/api/stripe/checkout";
      let result = await requestCheckout(primaryEndpoint, bodyPayload);

      // Automatic failover: if Stripe is 503, fall back seamlessly to Whop (all 7 SKUs supported)
      if (!result.ok && provider === "stripe" && result.status === 503) {
        result = await requestCheckout("/api/whop/checkout", bodyPayload);
      }

      if (result.status === 401) {
        const back =
          typeof window !== "undefined"
            ? `${window.location.pathname}${window.location.search}`
            : localizePath("/pricing", locale);
        window.location.href = `/api/auth/signin/google?callbackUrl=${encodeURIComponent(back)}`;
        return;
      }

      if (!result.ok || !result.checkoutUrl) {
        throw new Error(result.message || errorFallback);
      }

      window.location.href = result.checkoutUrl;
    } catch (err) {
      const msg = err instanceof Error ? err.message : failedFallback;
      trackEvent("checkout_error", {
        provider,
        product_id: productId,
        locale,
        reason: msg.slice(0, 80),
      });
      setError(msg);
      setLoading(false);
      submittingRef.current = false;
      setTimeout(() => {
        alertRef.current?.scrollIntoView({ behavior: "smooth", block: "center" });
      }, 50);
    }
  }

  if (variant === "link") {
    return (
      <div style={{ display: "grid", gap: 4, width: "100%", textAlign: "center" }}>
        {error && (
          <div
            ref={alertRef}
            role="alert"
            style={{
              fontSize: 12,
              color: "#b91c1c",
              background: "#fef2f2",
              border: "1px solid #fecaca",
              borderRadius: 8,
              padding: "6px 8px",
            }}
          >
            <span>{error}</span>
          </div>
        )}
        <button
          type="button"
          onClick={handleCheckout}
          disabled={loading}
          style={{
            background: "transparent",
            border: "none",
            padding: "4px 6px",
            fontSize: 12.5,
            fontWeight: 600,
            color: "var(--text-secondary)",
            textDecoration: "underline",
            cursor: loading ? "wait" : "pointer",
            ...style,
          }}
        >
          <span>{loading ? loadingLabel : label}</span>
        </button>
      </div>
    );
  }

  return (
    <div style={{ display: "grid", gap: 6, width: "100%" }}>
      {error && (
        <div
          ref={alertRef}
          role="alert"
          style={{
            fontSize: 12.5,
            color: "#b91c1c",
            background: "#fef2f2",
            border: "1px solid #fecaca",
            borderRadius: 10,
            padding: "8px 10px",
            textAlign: "center",
            lineHeight: 1.4,
            fontWeight: 600,
          }}
        >
          <span>{error}</span>
        </div>
      )}
      <button
        type="button"
        onClick={handleCheckout}
        disabled={loading}
        className={className}
        style={{
          minHeight: 50,
          fontWeight: 800,
          fontSize: 15.5,
          ...style,
          cursor: loading ? "wait" : "pointer",
        }}
      >
        <span>{loading ? loadingLabel : label}</span>
      </button>
      {sublabel ? (
        <div
          className="notranslate"
          translate="no"
          style={{
            fontSize: 11.5,
            opacity: 0.78,
            textAlign: "center",
            lineHeight: 1.35,
          }}
        >
          <span>{sublabel}</span>
        </div>
      ) : null}
    </div>
  );
}

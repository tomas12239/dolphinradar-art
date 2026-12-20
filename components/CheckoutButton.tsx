"use client";

import React, { useRef, useState } from "react";
import { DEFAULT_LOCALE, localizePath, type Locale } from "@/i18n/config";
import { trackEvent } from "@/lib/analytics";

interface CheckoutButtonProps {
  productId: string;
  label: string;
  locale?: Locale;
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
  targetHandle,
  sublabel = "Apple Pay · Google Pay · Card · Whop",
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
      provider: "whop",
      product_id: productId,
      locale,
      handle: effectiveHandle,
    });

    try {
      const attemptId =
        typeof crypto !== "undefined" && typeof crypto.randomUUID === "function"
          ? crypto.randomUUID()
          : `att_${Date.now()}_${Math.random().toString(36).slice(2, 10)}`;

      const res = await fetch("/api/whop/checkout", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          product_id: productId,
          checkout_attempt_id: attemptId,
          locale,
          ...(effectiveHandle ? { handle: effectiveHandle } : {}),
        }),
      });

      if (res.status === 401) {
        const back =
          typeof window !== "undefined"
            ? `${window.location.pathname}${window.location.search}`
            : localizePath("/pricing", locale);
        window.location.href = `/api/auth/signin/google?callbackUrl=${encodeURIComponent(back)}`;
        return;
      }

      const payload = (await res.json().catch(() => ({}))) as {
        code?: number;
        message?: string;
        data?: { checkout_url?: string };
      };

      if (!res.ok || !payload.data?.checkout_url) {
        throw new Error(payload.message || errorFallback);
      }

      window.location.href = payload.data.checkout_url;
    } catch (err) {
      const msg = err instanceof Error ? err.message : failedFallback;
      trackEvent("checkout_error", {
        provider: "whop",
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

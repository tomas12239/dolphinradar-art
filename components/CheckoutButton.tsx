"use client";

import React, { useState } from "react";
import { DEFAULT_LOCALE, localizePath, type Locale } from "@/i18n/config";

interface CheckoutButtonProps {
  productId: string;
  label: string;
  locale?: Locale;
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
  loadingLabel = "Starting secure checkout...",
  errorFallback = "Unable to start checkout session",
  failedFallback = "Checkout failed",
  className,
  style,
}: CheckoutButtonProps) {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleCheckout() {
    if (loading) return;
    setLoading(true);
    setError(null);
    try {
      const attemptId =
        typeof crypto !== "undefined" && typeof crypto.randomUUID === "function"
          ? crypto.randomUUID()
          : `att_${Date.now()}_${Math.random().toString(36).slice(2, 10)}`;

      const res = await fetch("/api/anyway/checkout", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          product_id: productId,
          checkout_attempt_id: attemptId,
          locale,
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
      setError(err instanceof Error ? err.message : failedFallback);
      setLoading(false);
    }
  }

  return (
    <div style={{ display: "grid", gap: 6, width: "100%" }}>
      <button
        type="button"
        onClick={handleCheckout}
        disabled={loading}
        className={className}
        style={{ minHeight: 52, fontWeight: 800, fontSize: 16, ...style, cursor: loading ? "wait" : "pointer" }}
      >
        <span>{loading ? loadingLabel : label}</span>
      </button>
      <div style={{ fontSize: 11.5, opacity: 0.78, textAlign: "center", lineHeight: 1.35 }}>
        <span>100% Anonymous Checkout · No Sign-Up Required</span>
      </div>
      {error && (
        <div
          role="alert"
          style={{
            fontSize: 12,
            color: "#dc2626",
            textAlign: "center",
            lineHeight: 1.4,
          }}
        >
          {error}
        </div>
      )}
    </div>
  );
}

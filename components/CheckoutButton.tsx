"use client";

import React, { useState } from "react";

interface CheckoutButtonProps {
  productId: string;
  label: string;
  className?: string;
  style?: React.CSSProperties;
}

export function CheckoutButton({
  productId,
  label,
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
        }),
      });

      if (res.status === 401) {
        const back =
          typeof window !== "undefined"
            ? `${window.location.pathname}${window.location.search}`
            : "/pricing";
        window.location.href = `/api/auth/signin/google?callbackUrl=${encodeURIComponent(back)}`;
        return;
      }

      const payload = (await res.json().catch(() => ({}))) as {
        code?: number;
        message?: string;
        data?: { checkout_url?: string };
      };

      if (!res.ok || !payload.data?.checkout_url) {
        throw new Error(payload.message || "Unable to start checkout session");
      }

      window.location.href = payload.data.checkout_url;
    } catch (err) {
      setError(err instanceof Error ? err.message : "Checkout failed");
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
        style={{ ...style, cursor: loading ? "wait" : "pointer" }}
      >
        <span>{loading ? "Starting secure checkout..." : label}</span>
      </button>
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

"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";

interface OrderResponse {
  order?: {
    order_no: string;
    product_name: string;
    amount_cents: number;
    currency: string;
    credits: number;
    status: string;
    paid_at?: string | null;
  };
  user?: {
    email: string;
    credits_balance: number;
    plan_id: string;
  };
  error?: string;
}

export function PaySuccessClient({ orderNo }: { orderNo: string }) {
  const [data, setData] = useState<OrderResponse | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let alive = true;
    let attempts = 0;

    async function poll() {
      try {
        const res = await fetch(`/api/orders/${encodeURIComponent(orderNo)}`, {
          cache: "no-store",
        });
        const json = (await res.json().catch(() => ({}))) as OrderResponse;
        if (!alive) return;
        setData(json);
        setLoading(false);
        if (json.order?.status !== "paid" && attempts < 10) {
          attempts += 1;
          setTimeout(poll, 3000);
        }
      } catch {
        if (alive) setLoading(false);
      }
    }

    poll();
    return () => {
      alive = false;
    };
  }, [orderNo]);

  if (loading) {
    return (
      <div className="card" style={{ padding: 32, textAlign: "center" }}>
        <h1 style={{ marginTop: 0 }}>Confirming Your Order...</h1>
        <p style={{ color: "var(--text-secondary)" }}>Order reference: {orderNo}</p>
      </div>
    );
  }

  if (!data?.order) {
    return (
      <div className="card" style={{ padding: 32, textAlign: "center", display: "grid", gap: 16 }}>
        <h1 style={{ margin: 0 }}>Order Lookup</h1>
        <p style={{ margin: 0, color: "var(--text-secondary)" }}>
          {data?.error || "Please sign in with the Google account used at checkout to view your order status."}
        </p>
        <div style={{ display: "flex", gap: 12, justifyContent: "center", flexWrap: "wrap" }}>
          <Link
            href={`/auth/signin?callbackUrl=${encodeURIComponent(`/pay-success/${orderNo}`)}`}
            className="btn btn-primary"
          >
            <span>Sign in to View Order</span>
          </Link>
          <Link href="/pricing" className="btn btn-secondary">
            <span>Back to Pricing</span>
          </Link>
        </div>
      </div>
    );
  }

  const paid = data.order.status === "paid";
  const amount = (data.order.amount_cents / 100).toFixed(2);

  return (
    <div className="card" style={{ padding: 32, display: "grid", gap: 16 }}>
      <span className="badge" style={{ marginBottom: 0, width: "fit-content" }}>
        <span>{paid ? "Payment Confirmed" : "Payment Processing"}</span>
      </span>
      <h1 style={{ margin: 0, fontSize: "clamp(24px, 3vw, 32px)" }}>
        {paid ? `${data.order.product_name} Activated` : "Waiting for Payment Confirmation"}
      </h1>
      <p style={{ margin: 0, color: "var(--text-secondary)", lineHeight: 1.65 }}>
        {paid
          ? "Your payment has been verified and your DolphinRadar account credits have been updated automatically."
          : "Your payment is being finalized by our payment processor. This page refreshes automatically."}
      </p>

      <div
        style={{
          display: "grid",
          gap: 8,
          padding: 16,
          borderRadius: 12,
          border: "1px solid var(--border-strong)",
          background: "var(--surface)",
          fontSize: 14,
        }}
      >
        <div><strong>Order Reference:</strong> {data.order.order_no}</div>
        <div><strong>Plan:</strong> {data.order.product_name}</div>
        <div><strong>Amount:</strong> ${amount} {data.order.currency}</div>
        <div><strong>Credits Included:</strong> +{data.order.credits}</div>
        {data.user && (
          <div><strong>Current Balance:</strong> {data.user.credits_balance} credits ({data.user.email})</div>
        )}
      </div>

      <div style={{ display: "flex", gap: 12, flexWrap: "wrap" }}>
        <Link href="/tools" className="btn btn-primary">
          <span>Open Instagram Toolkit</span>
        </Link>
        <Link href="/" className="btn btn-secondary">
          <span>Return Home</span>
        </Link>
      </div>
    </div>
  );
}

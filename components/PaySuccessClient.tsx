"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { DEFAULT_LOCALE, localizePath, type Locale } from "@/i18n/config";
import { trackEvent } from "@/lib/analytics";
import type { Messages } from "@/i18n";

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

export function PaySuccessClient({
  orderNo,
  locale = DEFAULT_LOCALE,
  t,
  creditsUnit,
}: {
  orderNo: string;
  locale?: Locale;
  t: Messages["ui"]["paySuccess"];
  creditsUnit: string;
}) {
  const [data, setData] = useState<OrderResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [targetHandle, setTargetHandle] = useState<string>("");

  useEffect(() => {
    let alive = true;
    let attempts = 0;
    let purchaseTracked = false;

    async function poll() {
      try {
        const res = await fetch(`/api/orders/${encodeURIComponent(orderNo)}`, {
          cache: "no-store",
        });
        const json = (await res.json().catch(() => ({}))) as OrderResponse;
        if (!alive) return;
        setData(json);
        setLoading(false);
        if (json.order?.status === "paid" && !purchaseTracked) {
          purchaseTracked = true;
          trackEvent("purchase_confirmed", {
            order_no: json.order.order_no,
            value: json.order.amount_cents / 100,
            currency: json.order.currency,
          });
        }
        if (json.order?.status !== "paid" && attempts < 10) {
          attempts += 1;
          setTimeout(poll, 3000);
        }
      } catch {
        if (alive) setLoading(false);
      }
    }

    async function bootstrapAndPoll() {
      if (typeof window !== "undefined") {
        const sp = new URLSearchParams(window.location.search);
        const h = sp.get("handle") || "";
        if (h) setTargetHandle(h);
        const rt = sp.get("rt");
        if (rt) {
          try {
            const recRes = await fetch("/api/auth/guest-recover", {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({ token: rt, order_no: orderNo }),
            });
            if (recRes.ok) {
              sp.delete("rt");
              const nextSearch = sp.toString();
              window.history.replaceState({}, "", `${window.location.pathname}${nextSearch ? `?${nextSearch}` : ""}`);
            }
          } catch {}
        }
      }
      poll();
    }
    bootstrapAndPoll();
    return () => {
      alive = false;
    };
  }, [orderNo]);

  const paySuccessRoute = localizePath(`/pay-success/${orderNo}`, locale);
  const signInRoute = `${localizePath("/auth/signin", locale)}?callbackUrl=${encodeURIComponent(paySuccessRoute)}`;
  const pricingRoute = localizePath("/pricing", locale);
  const workspaceRoute = localizePath("/workspace", locale);
  const unlockRoute = targetHandle
    ? localizePath(`/sample-report?handle=${encodeURIComponent(targetHandle)}`, locale)
    : workspaceRoute;
  const homeRoute = localizePath("/", locale);

  if (loading) {
    return (
      <div className="card" style={{ padding: 32, textAlign: "center" }}>
        <h1 style={{ marginTop: 0 }}>{t.confirmingHeading}</h1>
        <p style={{ color: "var(--text-secondary)" }}>
          {t.orderRefPrefix} <span dir="ltr">{orderNo}</span>
        </p>
      </div>
    );
  }

  if (!data?.order) {
    return (
      <div className="card" style={{ padding: 32, textAlign: "center", display: "grid", gap: 16 }}>
        <h1 style={{ margin: 0 }}>{t.lookupHeading}</h1>
        <p style={{ margin: 0, color: "var(--text-secondary)" }}>
          {data?.error || t.lookupFallback}
        </p>
        <div style={{ display: "flex", gap: 12, justifyContent: "center", flexWrap: "wrap" }}>
          <Link href={signInRoute} className="btn btn-primary">
            <span>{t.signInToView}</span>
          </Link>
          <Link href={pricingRoute} className="btn btn-secondary">
            <span>{t.backToPricing}</span>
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
        <span>{paid ? t.badgeConfirmed : t.badgeProcessing}</span>
      </span>
      <h1 style={{ margin: 0, fontSize: "clamp(24px, 3vw, 32px)" }}>
        {paid
          ? t.activatedTemplate.replace("{product}", data.order.product_name)
          : t.waitingHeading}
      </h1>
      <p style={{ margin: 0, color: "var(--text-secondary)", lineHeight: 1.65 }}>
        {paid ? t.paidDesc : t.pendingDesc}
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
        <div>
          <strong>{t.orderRefLabel}</strong> <span dir="ltr">{data.order.order_no}</span>
        </div>
        <div>
          <strong>{t.planLabel}</strong> {data.order.product_name}
        </div>
        <div>
          <strong>{t.amountLabel}</strong>{" "}
          <span dir="ltr">
            ${amount} {data.order.currency}
          </span>
        </div>
        <div>
          <strong>{t.creditsIncludedLabel}</strong> <span dir="ltr">+{data.order.credits}</span>
        </div>
        {data.user && (
          <div>
            <strong>{t.currentBalanceLabel}</strong> {data.user.credits_balance} {creditsUnit} (
            <span dir="ltr">{data.user.email}</span>)
          </div>
        )}
      </div>

      <div style={{ display: "flex", gap: 12, flexWrap: "wrap" }}>
        <Link href={unlockRoute} className="btn btn-primary">
          <span>{targetHandle ? `Unlock @${targetHandle} Report →` : "Open Tracking Workspace →"}</span>
        </Link>
        <Link href={homeRoute} className="btn btn-secondary">
          <span>{t.returnHomeCta}</span>
        </Link>
      </div>
    </div>
  );
}

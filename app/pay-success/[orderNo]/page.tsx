import React from "react";
import type { Metadata } from "next";
import { PaySuccessClient } from "@/components/PaySuccessClient";

export const metadata: Metadata = {
  title: "Order Status | DolphinRadar",
  description: "Server-verified order confirmation and credit balance on DolphinRadar.",
  robots: { index: false, follow: false },
};

export default async function PaySuccessPage({
  params,
}: {
  params: Promise<{ orderNo: string }>;
}) {
  const { orderNo } = await params;
  return (
    <section className="section" style={{ paddingTop: 64, paddingBottom: 96 }}>
      <div className="container" style={{ maxWidth: 620, margin: "0 auto" }}>
        <PaySuccessClient orderNo={orderNo} />
      </div>
    </section>
  );
}

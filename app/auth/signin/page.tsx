import React from "react";
import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "Sign In | DolphinRadar",
  description: "Sign in with Google to manage credits, saved public profile watchlists, and plan upgrades on DolphinRadar.",
  robots: { index: false, follow: false },
};

export default async function SignInPage({
  searchParams,
}: {
  searchParams: Promise<{ callbackUrl?: string; error?: string }>;
}) {
  const params = await searchParams;
  const callbackUrl =
    params.callbackUrl && params.callbackUrl.startsWith("/") && !params.callbackUrl.startsWith("//")
      ? params.callbackUrl
      : "/";
  const googleHref = `/api/auth/signin/google?callbackUrl=${encodeURIComponent(callbackUrl)}`;

  return (
    <section className="section" style={{ paddingTop: 72, paddingBottom: 96 }}>
      <div className="container" style={{ maxWidth: 460, margin: "0 auto" }}>
        <div
          className="card"
          style={{
            padding: 32,
            display: "grid",
            gap: 18,
            textAlign: "center",
          }}
        >
          <h1 style={{ fontSize: "1.65rem", margin: 0 }}>Sign in to DolphinRadar</h1>
          <p style={{ margin: 0, fontSize: 14.5, lineHeight: 1.65, color: "var(--text-secondary)" }}>
            Sign in with Google to unlock 20 welcome credits, sync your analytics workspace, and upgrade to Starter, Pro Growth, or Agency plans. Free tools remain accessible without logging in.
          </p>

          {params.error && (
            <div
              role="alert"
              style={{
                padding: "10px 14px",
                borderRadius: 10,
                background: "var(--danger-soft)",
                color: "var(--danger)",
                fontSize: 13,
              }}
            >
              Sign-in did not complete ({params.error}). Please try again.
            </div>
          )}

          <a href={googleHref} className="btn btn-primary" style={{ width: "100%" }}>
            <span>Continue with Google</span>
          </a>

          <div style={{ fontSize: 12.5, color: "var(--text-muted)" }}>
            By signing in, you agree to our{" "}
            <Link href="/terms" style={{ textDecoration: "underline" }}>
              <span>Terms of Use</span>
            </Link>{" "}
            and{" "}
            <Link href="/privacy" style={{ textDecoration: "underline" }}>
              <span>Privacy Policy</span>
            </Link>
            .
          </div>
        </div>
      </div>
    </section>
  );
}

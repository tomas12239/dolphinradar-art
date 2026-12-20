"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { DEFAULT_LOCALE, localizePath, type Locale } from "@/i18n/config";

interface SessionUser {
  uuid: string;
  email: string;
  name: string;
  avatar_url: string;
  credits_balance: number;
  plan_id: string;
}

export interface AuthLabels {
  signIn: string;
  signOut: string;
  creditsUnit: string;
  creditsShort: string;
  balanceLabel: string;
  plans: string;
}

const DEFAULT_AUTH_LABELS: AuthLabels = {
  signIn: "Sign in",
  signOut: "Sign out",
  creditsUnit: "credits",
  creditsShort: "cr",
  balanceLabel: "Balance:",
  plans: "Plans",
};

export function AuthHeaderControls({
  mobile = false,
  locale = DEFAULT_LOCALE,
  labels = DEFAULT_AUTH_LABELS,
}: {
  mobile?: boolean;
  locale?: Locale;
  labels?: AuthLabels;
}) {
  const pathname = usePathname() || localizePath("/", locale);
  const [user, setUser] = useState<SessionUser | null>(null);
  const [loaded, setLoaded] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(() => {
    let active = true;
    fetch("/api/auth/session", { cache: "no-store" })
      .then((r) => (r.ok ? r.json() : null))
      .then((data: { authenticated?: boolean; user?: SessionUser | null } | null) => {
        if (!active) return;
        setUser(data?.authenticated && data.user ? data.user : null);
        setLoaded(true);
      })
      .catch(() => {
        if (active) setLoaded(true);
      });
    return () => {
      active = false;
    };
  }, []);

  async function handleSignOut() {
    await fetch("/api/auth/signout", { method: "POST" });
    setUser(null);
    setMenuOpen(false);
    window.location.reload();
  }

  const signInHref = `/api/auth/signin/google?callbackUrl=${encodeURIComponent(pathname)}`;
  const pricingHref = localizePath("/pricing", locale);
  const workspaceHref = localizePath("/workspace", locale);

  if (!loaded || !user) {
    return (
      <a
        href={signInHref}
        className="btn btn-outline btn-sm"
        style={{
          gap: 6,
          whiteSpace: "nowrap",
          width: mobile ? "100%" : "auto",
        }}
      >
        <svg width="14" height="14" viewBox="0 0 24 24" aria-hidden="true">
          <path fill="#4285F4" d="M23.5 12.3c0-.8-.1-1.6-.2-2.3H12v4.5h6.5c-.3 1.5-1.1 2.7-2.4 3.6v3h3.9c2.3-2.1 3.5-5.2 3.5-8.8z" />
          <path fill="#34A853" d="M12 24c3.2 0 6-1.1 8-2.9l-3.9-3c-1.1.7-2.5 1.2-4.1 1.2-3.2 0-5.8-2.1-6.8-5H1.2v3.1C3.2 21.3 7.3 24 12 24z" />
          <path fill="#FBBC05" d="M5.2 14.3c-.2-.7-.4-1.5-.4-2.3s.1-1.6.4-2.3V6.6H1.2C.4 8.2 0 10 0 12s.4 3.8 1.2 5.4l4-3.1z" />
          <path fill="#EA4335" d="M12 4.8c1.8 0 3.3.6 4.6 1.8l3.4-3.4C18 1.2 15.2 0 12 0 7.3 0 3.2 2.7 1.2 6.6l4 3.1c1-2.9 3.6-4.9 6.8-4.9z" />
        </svg>
        <span>{labels.signIn}</span>
      </a>
    );
  }

  if (mobile) {
    return (
      <div
        style={{
          display: "grid",
          gap: 8,
          padding: "10px 12px",
          borderRadius: 12,
          border: "1px solid var(--border-strong)",
          background: "var(--surface)",
          width: "100%",
        }}
      >
        <div style={{ fontSize: 13, fontWeight: 700, overflow: "hidden", textOverflow: "ellipsis" }}>
          {user.email}
        </div>
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 8 }}>
          <span className="badge" style={{ marginBottom: 0 }}>
            <span>
              {user.credits_balance} {labels.creditsUnit}
            </span>
          </span>
          <div style={{ display: "flex", gap: 8 }}>
            <Link href={workspaceHref} className="btn btn-primary btn-sm">
              <span>Workspace</span>
            </Link>
            <button
              type="button"
              onClick={handleSignOut}
              className="btn btn-outline btn-sm"
            >
              <span>{labels.signOut}</span>
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div style={{ position: "relative", display: "inline-flex", alignItems: "center" }}>
      <button
        type="button"
        onClick={() => setMenuOpen((v) => !v)}
        aria-expanded={menuOpen}
        style={{
          display: "inline-flex",
          alignItems: "center",
          gap: 8,
          paddingBlock: 5,
          paddingInlineStart: 6,
          paddingInlineEnd: 12,
          borderRadius: 999,
          border: "1px solid var(--border-strong)",
          background: "#ffffff",
          color: "var(--text)",
          fontSize: 13,
          fontWeight: 600,
          cursor: "pointer",
          whiteSpace: "nowrap",
        }}
      >
        <span
          style={{
            width: 24,
            height: 24,
            borderRadius: "50%",
            background: "var(--primary)",
            color: "#ffffff",
            display: "inline-flex",
            alignItems: "center",
            justifyContent: "center",
            fontSize: 11,
            fontWeight: 800,
          }}
        >
          <span>{(user.name || user.email || "U").slice(0, 1).toUpperCase()}</span>
        </span>
        <span>
          {user.credits_balance} {labels.creditsShort}
        </span>
      </button>

      {menuOpen && (
        <div
          style={{
            position: "absolute",
            insetInlineEnd: 0,
            top: "calc(100% + 8px)",
            minWidth: 230,
            padding: 14,
            borderRadius: 14,
            background: "#ffffff",
            color: "var(--text)",
            border: "1px solid var(--border-strong)",
            boxShadow: "var(--shadow-md)",
            zIndex: 80,
            display: "grid",
            gap: 8,
          }}
        >
          <div style={{ fontSize: 13, fontWeight: 700, wordBreak: "break-all" }}>
            {user.name}
          </div>
          <div style={{ fontSize: 12, color: "var(--text-muted)", wordBreak: "break-all" }}>
            {user.email}
          </div>
          <div style={{ fontSize: 12.5, color: "var(--text-secondary)" }}>
            {labels.balanceLabel}{" "}
            <strong>
              {user.credits_balance} {labels.creditsUnit}
            </strong>
          </div>
          <div style={{ display: "flex", gap: 8, marginTop: 4 }}>
            <Link
              href={workspaceHref}
              onClick={() => setMenuOpen(false)}
              className="btn btn-primary btn-sm"
              style={{ flex: 1 }}
            >
              <span>Workspace</span>
            </Link>
            <Link
              href={pricingHref}
              onClick={() => setMenuOpen(false)}
              className="btn btn-secondary btn-sm"
              style={{ flex: 1 }}
            >
              <span>{labels.plans}</span>
            </Link>
          </div>
          <button
            type="button"
            onClick={handleSignOut}
            className="btn btn-outline btn-sm"
            style={{ width: "100%" }}
          >
            <span>{labels.signOut}</span>
          </button>
        </div>
      )}
    </div>
  );
}

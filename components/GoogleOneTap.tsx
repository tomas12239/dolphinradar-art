"use client";

import { useEffect } from "react";

interface PromptMomentNotification {
  isNotDisplayed?: () => boolean;
  isSkippedMoment?: () => boolean;
  isDismissedMoment?: () => boolean;
}

declare global {
  interface Window {
    google?: {
      accounts?: {
        id?: {
          initialize: (cfg: {
            client_id: string;
            callback: (resp: { credential?: string }) => void;
            auto_select?: boolean;
            cancel_on_tap_outside?: boolean;
            use_fedcm_for_prompt?: boolean;
            itp_support?: boolean;
            context?: "signin" | "signup" | "use";
          }) => void;
          prompt: (momentListener?: (notification: PromptMomentNotification) => void) => void;
          cancel?: () => void;
        };
      };
    };
  }
}

export function GoogleOneTap() {
  useEffect(() => {
    // FedCM requires HTTPS and interactive user sessions; skip in non-HTTPS or automated webdriver audits
    if (typeof window === "undefined" || window.location.protocol !== "https:") {
      return;
    }
    if (typeof navigator !== "undefined" && navigator.webdriver) {
      return;
    }
    // Never cover the Hero search CTA on mobile viewports where One Tap iframe intercepts clicks
    if (typeof window !== "undefined" && window.innerWidth < 768) {
      return;
    }

    let cancelled = false;

    async function init() {
      try {
        const pathname = typeof window !== "undefined" ? window.location.pathname : "";
        if (
          pathname.includes("/pricing") ||
          pathname.includes("/pay-success") ||
          pathname.includes("/checkout")
        ) {
          return;
        }
        const [sessRes, provRes] = await Promise.all([
          fetch("/api/auth/session", { cache: "no-store" }),
          fetch("/api/auth/providers", { cache: "no-store" }),
        ]);
        if (cancelled || !sessRes.ok || !provRes.ok) return;
        const sess = (await sessRes.json()) as { authenticated?: boolean };
        const prov = (await provRes.json()) as {
          googleOneTap?: boolean;
          clientId?: string | null;
        };
        if (sess.authenticated || !prov.googleOneTap || !prov.clientId) return;

        const clientId = prov.clientId;
        const existing = document.querySelector(
          'script[src="https://accounts.google.com/gsi/client"]',
        );
        const start = () => {
          if (cancelled || !window.google?.accounts?.id) return;
          window.google.accounts.id.initialize({
            client_id: clientId,
            auto_select: false,
            cancel_on_tap_outside: true,
            use_fedcm_for_prompt: true,
            itp_support: true,
            context: "signin",
            callback: async (response) => {
              if (!response.credential) return;
              const r = await fetch("/api/auth/one-tap", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ credential: response.credential }),
              });
              if (r.ok) {
                window.location.reload();
              }
            },
          });
          window.google.accounts.id.prompt(() => {
            // Gracefully absorb FedCM/One Tap non-display notifications
          });
        };

        if (existing) {
          start();
          return;
        }
        const script = document.createElement("script");
        script.src = "https://accounts.google.com/gsi/client";
        script.async = true;
        script.defer = true;
        script.onload = start;
        document.head.appendChild(script);
      } catch {
        // Non-blocking progressive enhancement
      }
    }

    init();
    return () => {
      cancelled = true;
      try {
        window.google?.accounts?.id?.cancel?.();
      } catch {
        // Ignore cleanup errors if GIS is not yet ready
      }
    };
  }, []);

  return null;
}

"use client";

import { useEffect } from "react";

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
          }) => void;
          prompt: () => void;
        };
      };
    };
  }
}

export function GoogleOneTap() {
  useEffect(() => {
    let cancelled = false;

    async function init() {
      try {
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
          window.google.accounts.id.prompt();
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
    };
  }, []);

  return null;
}

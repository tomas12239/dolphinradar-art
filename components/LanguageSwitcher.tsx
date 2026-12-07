"use client";

import React, { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  LOCALE_META,
  ORDERED_LOCALES,
  localizePath,
  stripLocaleFromPath,
  type Locale,
} from "@/i18n/config";

interface LanguageSwitcherProps {
  locale: Locale;
  ariaLabel: string;
  variant?: "header" | "mobile" | "footer";
  onNavigate?: () => void;
}

export function LanguageSwitcher({
  locale,
  ariaLabel,
  variant = "header",
  onNavigate,
}: LanguageSwitcherProps) {
  const pathname = usePathname() || "/";
  const [open, setOpen] = useState(false);
  const rootRef = useRef<HTMLDivElement>(null);

  const current = LOCALE_META[locale] || LOCALE_META.en;
  const { basePath } = stripLocaleFromPath(pathname);

  useEffect(() => {
    if (!open) return;
    function onDocClick(e: MouseEvent) {
      if (rootRef.current && !rootRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    }
    function onKeyDown(e: KeyboardEvent) {
      if (e.key === "Escape") setOpen(false);
    }
    document.addEventListener("mousedown", onDocClick);
    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("mousedown", onDocClick);
      document.removeEventListener("keydown", onKeyDown);
    };
  }, [open]);

  const isFooter = variant === "footer";
  const isMobile = variant === "mobile";

  return (
    <div
      ref={rootRef}
      className={`lang-switcher lang-switcher-${variant}`}
      style={{
        position: "relative",
        display: isMobile ? "block" : "inline-flex",
        width: isMobile ? "100%" : "auto",
      }}
    >
      <button
        type="button"
        className={`lang-trigger${isFooter ? " lang-trigger-dark" : ""}${isMobile ? " lang-trigger-mobile" : ""}`}
        aria-label={ariaLabel}
        aria-haspopup="menu"
        aria-expanded={open}
        onClick={() => setOpen((v) => !v)}
      >
        <svg
          width="15"
          height="15"
          viewBox="0 0 24 24"
          fill="none"
          aria-hidden="true"
          style={{ flexShrink: 0 }}
        >
          <circle cx="12" cy="12" r="9.5" stroke="currentColor" strokeWidth="1.8" />
          <path
            d="M2.8 12h18.4M12 2.5c2.6 2.7 4 6 4 9.5s-1.4 6.8-4 9.5c-2.6-2.7-4-6-4-9.5s1.4-6.8 4-9.5Z"
            stroke="currentColor"
            strokeWidth="1.6"
          />
        </svg>
        <span translate="no" className="notranslate">
          {isMobile ? `${current.shortCode} · ${current.nativeName}` : current.shortCode}
        </span>
        <svg
          width="12"
          height="12"
          viewBox="0 0 20 20"
          fill="none"
          aria-hidden="true"
          style={{
            transform: open ? "rotate(180deg)" : "none",
            transition: "transform 0.15s ease",
            flexShrink: 0,
          }}
        >
          <path
            d="M5 7.5L10 12.5L15 7.5"
            stroke="currentColor"
            strokeWidth="1.8"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      </button>

      {open && (
        <div
          role="menu"
          aria-label={ariaLabel}
          className={`lang-menu${isFooter ? " lang-menu-up" : ""}${isMobile ? " lang-menu-mobile" : ""}`}
        >
          {ORDERED_LOCALES.map((code) => {
            const item = LOCALE_META[code];
            const href = localizePath(basePath, code);
            const active = code === locale;
            return (
              <Link
                key={code}
                href={href}
                role="menuitem"
                hrefLang={code}
                dir={item.dir}
                translate="no"
                className={`lang-option notranslate${active ? " active" : ""}`}
                onClick={() => {
                  setOpen(false);
                  onNavigate?.();
                }}
              >
                <span className="lang-option-code">{item.shortCode}</span>
                <span className="lang-option-name">{item.nativeName}</span>
              </Link>
            );
          })}
        </div>
      )}
    </div>
  );
}

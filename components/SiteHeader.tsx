"use client";

import React, { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { BrandLogo } from "./BrandLogo";

const NAV_LINKS = [
  { href: "/#features", label: "Features" },
  { href: "/sample-report", label: "Sample Report" },
  { href: "/tools", label: "Toolkit" },
  { href: "/pricing", label: "Pricing" },
  { href: "/faq", label: "Help Center" },
];

export function SiteHeader() {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);

  return (
    <>
      <div className="top-banner">
        Explore public Instagram analytics without logging in —{" "}
        <Link href="/sample-report">Open interactive sample report →</Link>
      </div>
      <header className="site-header">
        <div className="container header-inner">
          <Link href="/" className="brand-link" aria-label="DolphinRadar Home">
            <BrandLogo />
          </Link>

          <nav className="nav-desktop" aria-label="Primary Navigation">
            {NAV_LINKS.map((item) => {
              const active =
                item.href !== "/#features" &&
                (pathname === item.href || pathname.startsWith(`${item.href}/`));
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={`nav-link${active ? " nav-link-active" : ""}`}
                >
                  {item.label}
                </Link>
              );
            })}
          </nav>

          <div className="header-actions">
            <Link href="/tools" className="btn btn-outline btn-sm">
              Free Tools
            </Link>
            <Link href="/sample-report" className="btn btn-primary btn-sm">
              View Sample
            </Link>
          </div>

          <button
            type="button"
            className="mobile-menu-btn"
            aria-label={open ? "Close menu" : "Open menu"}
            aria-expanded={open}
            onClick={() => setOpen((v) => !v)}
          >
            <svg width="20" height="20" viewBox="0 0 20 20" fill="none" aria-hidden="true">
              {open ? (
                <path
                  d="M5 5L15 15M15 5L5 15"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                />
              ) : (
                <path
                  d="M3 6H17M3 10H17M3 14H17"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                />
              )}
            </svg>
          </button>
        </div>

        <div className={`mobile-drawer${open ? " open" : ""}`}>
          <div className="mobile-drawer-links">
            {NAV_LINKS.map((item) => (
              <Link key={item.href} href={item.href} onClick={() => setOpen(false)}>
                {item.label}
              </Link>
            ))}
            <Link
              href="/sample-report"
              className="btn btn-primary"
              style={{ marginTop: 6 }}
              onClick={() => setOpen(false)}
            >
              Open Sample Report
            </Link>
          </div>
        </div>
      </header>
    </>
  );
}

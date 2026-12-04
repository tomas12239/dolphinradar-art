"use client";

import React, { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { BrandLogo } from "./BrandLogo";
import { AuthHeaderControls } from "./AuthHeaderControls";
import { getMessages } from "@/i18n";

export function SiteHeader() {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const { header } = getMessages("en");

  const navLinks = [
    { href: "/#features", label: header.nav.features },
    { href: "/sample-report", label: header.nav.sampleReport },
    { href: "/tools", label: header.nav.toolkit },
    { href: "/pricing", label: header.nav.pricing },
    { href: "/faq", label: header.nav.helpCenter },
  ];

  return (
    <>
      <div className="top-banner">
        {header.bannerPrefix} <Link href="/sample-report">{header.bannerCta}</Link>
      </div>
      <header className="site-header">
        <div className="container header-inner">
          <Link href="/" className="brand-link" aria-label={header.homeAria}>
            <BrandLogo />
          </Link>

          <nav className="nav-desktop" aria-label={header.navAria}>
            {navLinks.map((item) => {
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
            <AuthHeaderControls />
            <Link href="/tools" className="btn btn-outline btn-sm">
              <span>{header.freeToolsCta}</span>
            </Link>
            <Link href="/sample-report" className="btn btn-primary btn-sm">
              <span>{header.viewSampleCta}</span>
            </Link>
          </div>

          <button
            type="button"
            className="mobile-menu-btn"
            aria-label={open ? header.closeMenuAria : header.openMenuAria}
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
            <AuthHeaderControls mobile />
            {navLinks.map((item) => (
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
              {header.mobileSampleCta}
            </Link>
          </div>
        </div>
      </header>
    </>
  );
}

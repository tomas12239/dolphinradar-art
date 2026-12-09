"use client";

import React, { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { BrandLogo } from "./BrandLogo";
import { AuthHeaderControls, type AuthLabels } from "./AuthHeaderControls";
import { LanguageSwitcher } from "./LanguageSwitcher";
import { DEFAULT_LOCALE, localizePath, type Locale } from "@/i18n/config";
import type { Messages } from "@/i18n";

interface SiteHeaderProps {
  locale?: Locale;
  header: Messages["header"];
  authLabels: AuthLabels;
  toolkitLinks?: { slug: string; shortTitle: string }[];
  switchLanguageAria: string;
}

export function SiteHeader({
  locale = DEFAULT_LOCALE,
  header,
  authLabels,
  toolkitLinks = [],
  switchLanguageAria,
}: SiteHeaderProps) {
  const pathname = usePathname() || "/";
  const [open, setOpen] = useState(false);
  const [toolsOpen, setToolsOpen] = useState(false);
  const [mobileToolsOpen, setMobileToolsOpen] = useState(false);

  const navLinks = [
    { href: localizePath("/#features", locale), baseHref: "/#features", label: header.nav.features },
    { href: localizePath("/sample-report", locale), baseHref: "/sample-report", label: header.nav.sampleReport },
    { href: localizePath("/tools", locale), baseHref: "/tools", label: header.nav.toolkit },
    { href: localizePath("/pricing", locale), baseHref: "/pricing", label: header.nav.pricing },
    { href: localizePath("/faq", locale), baseHref: "/faq", label: header.nav.helpCenter },
  ];

  const homeHref = localizePath("/", locale);
  const sampleHref = localizePath("/sample-report", locale);
  const toolsHref = localizePath("/tools", locale);

  return (
    <>
      <div className="top-banner">
        {header.bannerPrefix} <Link href={sampleHref}>{header.bannerCta}</Link>
      </div>
      <header className="site-header">
        <div className="container header-inner">
          <Link href={homeHref} className="brand-link" aria-label={header.homeAria}>
            <BrandLogo />
          </Link>

          <nav className="nav-desktop" aria-label={header.navAria}>
            {navLinks.map((item) => {
              const active =
                item.baseHref !== "/#features" &&
                (pathname === item.href || pathname.startsWith(`${item.href}/`));
              if (item.baseHref === "/tools" && toolkitLinks.length > 0) {
                return (
                  <div
                    key={item.href}
                    className={`nav-dropdown${toolsOpen ? " open" : ""}`}
                    onMouseEnter={() => setToolsOpen(true)}
                    onMouseLeave={() => setToolsOpen(false)}
                  >
                    <button
                      type="button"
                      className={`nav-link nav-dropdown-trigger${active ? " nav-link-active" : ""}`}
                      aria-expanded={toolsOpen}
                      aria-haspopup="menu"
                      onClick={() => setToolsOpen((v) => !v)}
                    >
                      <span>{item.label}</span>
                      <span className="nav-caret" aria-hidden="true">▾</span>
                    </button>
                    <div className="nav-dropdown-menu" role="menu">
                      <Link
                        href={item.href}
                        className="nav-dropdown-all"
                        role="menuitem"
                        onClick={() => setToolsOpen(false)}
                      >
                        <span>{header.freeToolsCta}</span>
                      </Link>
                      <div className="nav-dropdown-grid">
                        {toolkitLinks.map((tool) => (
                          <Link
                            key={tool.slug}
                            href={localizePath(`/tools/${tool.slug}`, locale)}
                            className="nav-dropdown-item"
                            role="menuitem"
                            onClick={() => setToolsOpen(false)}
                          >
                            <span>{tool.shortTitle}</span>
                          </Link>
                        ))}
                      </div>
                    </div>
                  </div>
                );
              }
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={`nav-link${active ? " nav-link-active" : ""}`}
                >
                  <span>{item.label}</span>
                </Link>
              );
            })}
          </nav>

          <div className="header-actions">
            <LanguageSwitcher
              locale={locale}
              ariaLabel={switchLanguageAria}
              variant="header"
            />
            <AuthHeaderControls locale={locale} labels={authLabels} />
            <Link href={toolsHref} className="btn btn-outline btn-sm">
              <span>{header.freeToolsCta}</span>
            </Link>
            <Link href={sampleHref} className="btn btn-primary btn-sm">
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
            <LanguageSwitcher
              locale={locale}
              ariaLabel={switchLanguageAria}
              variant="mobile"
              onNavigate={() => setOpen(false)}
            />
            <AuthHeaderControls mobile locale={locale} labels={authLabels} />
            {navLinks.map((item) => {
              if (item.baseHref === "/tools" && toolkitLinks.length > 0) {
                return (
                  <div key={item.href} className="mobile-tools-group">
                    <button
                      type="button"
                      className="mobile-tools-toggle"
                      aria-expanded={mobileToolsOpen}
                      onClick={() => setMobileToolsOpen((v) => !v)}
                    >
                      <span>{item.label}</span>
                      <span aria-hidden="true">{mobileToolsOpen ? "▴" : "▾"}</span>
                    </button>
                    {mobileToolsOpen && (
                      <div className="mobile-tools-list">
                        <Link href={item.href} onClick={() => setOpen(false)}>
                          <span>{header.freeToolsCta}</span>
                        </Link>
                        {toolkitLinks.map((tool) => (
                          <Link
                            key={tool.slug}
                            href={localizePath(`/tools/${tool.slug}`, locale)}
                            onClick={() => setOpen(false)}
                          >
                            <span>{tool.shortTitle}</span>
                          </Link>
                        ))}
                      </div>
                    )}
                  </div>
                );
              }
              return (
                <Link key={item.href} href={item.href} onClick={() => setOpen(false)}>
                  <span>{item.label}</span>
                </Link>
              );
            })}
            <Link
              href={sampleHref}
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

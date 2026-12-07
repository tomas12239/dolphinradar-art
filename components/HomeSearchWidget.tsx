"use client";

import React, { useState } from "react";
import Link from "next/link";
import { DEMO_PROFILES, type DemoProfileReport } from "@/lib/sample-data";
import { DEFAULT_LOCALE, localizePath, type Locale } from "@/i18n/config";
import type { Messages } from "@/i18n";

interface AnalyzeResponse {
  status: "demo" | "live" | "provider_not_configured" | "error";
  query?: string;
  message?: string;
  profile?: DemoProfileReport;
}

export function HomeSearchWidget({
  locale = DEFAULT_LOCALE,
  t,
}: {
  locale?: Locale;
  t: Messages["searchWidget"];
}) {
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<AnalyzeResponse | null>(null);

  async function runAnalyze(rawValue: string) {
    const cleaned = rawValue.trim();
    if (!cleaned) return;
    setLoading(true);
    try {
      const res = await fetch(
        `/api/analyze?username=${encodeURIComponent(cleaned)}&locale=${encodeURIComponent(locale)}`,
      );
      const data = (await res.json()) as AnalyzeResponse;
      setResult(data);
    } catch {
      setResult({
        status: "error",
        message: t.networkError,
      });
    } finally {
      setLoading(false);
    }
  }

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    void runAnalyze(input || DEMO_PROFILES[0].handle);
  }

  const sampleHref = localizePath("/sample-report", locale);

  return (
    <div>
      <form className="search-shell" onSubmit={handleSubmit} role="search" aria-label={t.formAria}>
        <span className="search-icon" aria-hidden="true">
          <svg width="22" height="22" viewBox="0 0 24 24" fill="none">
            <rect x="3" y="3" width="18" height="18" rx="5" stroke="currentColor" strokeWidth="1.8" />
            <circle cx="12" cy="12" r="4" stroke="currentColor" strokeWidth="1.8" />
            <circle cx="17.5" cy="6.5" r="1.2" fill="currentColor" />
          </svg>
        </span>
        <input
          type="text"
          className="search-input"
          placeholder={t.placeholder}
          value={input}
          onChange={(e) => setInput(e.target.value)}
          aria-label={t.inputAria}
        />
        <button type="submit" className="btn btn-primary" disabled={loading}>
          <span>{loading ? t.submitLoading : t.submitIdle}</span>
        </button>
      </form>

      <div className="quick-chips">
        <span>{t.quickDemoLabel}</span>
        {DEMO_PROFILES.map((p) => (
          <button
            key={p.handle}
            type="button"
            className="chip-btn notranslate"
            translate="no"
            onClick={() => {
              setInput(`@${p.handle}`);
              void runAnalyze(p.handle);
            }}
          >
            <span>@{p.handle}</span>
          </button>
        ))}
      </div>

      <p className="hero-sample-link">
        {t.samplePrompt} <Link href={sampleHref}>{t.sampleLink}</Link>
      </p>

      {result && (
        <div className="result-card" role="region" aria-live="polite">
          {result.profile ? (
            <>
              <div className="result-head">
                <div className="profile-ident">
                  <span className="avatar-circle" style={{ background: result.profile.avatarBg }}>
                    {result.profile.avatarInitials}
                  </span>
                  <div>
                    <div style={{ display: "flex", alignItems: "center", gap: 8, flexWrap: "wrap" }}>
                      <strong style={{ fontSize: 18 }} dir="ltr">
                        @{result.profile.handle}
                      </strong>
                      <span className="badge" style={{ marginBottom: 0 }}>
                        {result.status === "demo" ? t.demoBadge : t.liveBadge}
                      </span>
                    </div>
                    <div style={{ fontSize: 14, color: "var(--text-secondary)", marginTop: 2 }}>
                      {result.profile.displayName}
                    </div>
                  </div>
                </div>
                <Link
                  href={localizePath(
                    `/sample-report?handle=${encodeURIComponent(result.profile.handle)}`,
                    locale,
                  )}
                  className="btn btn-primary btn-sm"
                >
                  {t.openFullReport}
                </Link>
              </div>

              <div className="kpi-grid-4">
                <div className="kpi-box">
                  <div className="kpi-label">{t.kpiFollowers}</div>
                  <div className="kpi-value">{result.profile.followers.toLocaleString()}</div>
                </div>
                <div className="kpi-box">
                  <div className="kpi-label">{t.kpiEngagement}</div>
                  <div className="kpi-value">{result.profile.engagementRate}%</div>
                </div>
                <div className="kpi-box">
                  <div className="kpi-label">{t.kpiNewFollows}</div>
                  <div className="kpi-value" style={{ color: "var(--success)" }} dir="ltr">
                    +{result.profile.weeklyNewFollows}
                  </div>
                </div>
                <div className="kpi-box">
                  <div className="kpi-label">{t.kpiUnfollows}</div>
                  <div className="kpi-value" style={{ color: "var(--danger)" }} dir="ltr">
                    -{result.profile.weeklyUnfollows}
                  </div>
                </div>
              </div>

              <div style={{ marginTop: 18 }}>
                <div style={{ fontSize: 13, fontWeight: 700, color: "var(--primary)", marginBottom: 6 }}>
                  {t.aiHighlightTitle}
                </div>
                <p style={{ margin: 0, fontSize: 14, color: "var(--text-secondary)" }}>
                  {result.profile.aiSummary[0]}
                </p>
              </div>
            </>
          ) : (
            <div>
              <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 12, flexWrap: "wrap" }}>
                <div>
                  <span className="badge" style={{ marginBottom: 8 }}>
                    {t.noticeBadge}
                  </span>
                  <h3 style={{ margin: "0 0 6px", fontSize: 18 }}>
                    {t.noticeHeadingPrefix}
                    {result.query || t.noticeFallbackHandle} {t.noticeHeadingSuffix}
                  </h3>
                  <p style={{ margin: 0, fontSize: 14, color: "var(--text-secondary)" }}>
                    {result.message}
                  </p>
                </div>
                <Link href={sampleHref} className="btn btn-primary btn-sm">
                  {t.exploreDemoBtn}
                </Link>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}

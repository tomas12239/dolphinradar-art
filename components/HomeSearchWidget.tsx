"use client";

import React, { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { DEMO_PROFILES, type DemoProfileReport } from "@/lib/sample-data";
import { DEFAULT_LOCALE, localizePath, type Locale } from "@/i18n/config";
import { formatCompactNumber, trackEvent } from "@/lib/analytics";
import type { Messages } from "@/i18n";

interface LiveMeta {
  avatarUrl?: string | null;
  avgLikes?: number;
  avgComments?: number;
  avgPlays?: number;
  followersDelta?: number;
  followingDelta?: number;
  snapshotsCount?: number;
  totalReels?: number;
  totalTopics?: number;
  highlightsCount?: number;
  lockedReelsCount?: number;
  lockedTopicsCount?: number;
  isPrivate?: boolean;
}

interface AnalyzeResponse {
  status: "demo" | "live" | "not_found" | "provider_not_configured" | "error";
  query?: string;
  message?: string;
  unlocked?: boolean;
  profile?: DemoProfileReport & { avatarUrl?: string };
  meta?: LiveMeta;
}

const LOADING_STEPS = [
  "Connecting to public Instagram profile...",
  "Loading recent reels, highlights & engagement...",
  "Computing live activity snapshot...",
];

export function HomeSearchWidget({
  locale = DEFAULT_LOCALE,
  t,
}: {
  locale?: Locale;
  t: Messages["searchWidget"];
}) {
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [loadingStep, setLoadingStep] = useState(0);
  const [avatarFailed, setAvatarFailed] = useState(false);
  const [result, setResult] = useState<AnalyzeResponse | null>(null);
  const resultRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (!loading) {
      setLoadingStep(0);
      return;
    }
    const t1 = setTimeout(() => setLoadingStep(1), 1200);
    const t2 = setTimeout(() => setLoadingStep(2), 2800);
    return () => {
      clearTimeout(t1);
      clearTimeout(t2);
    };
  }, [loading]);

  async function runAnalyze(rawValue: string) {
    const cleaned = rawValue.trim();
    if (!cleaned) return;
    setLoading(true);
    setAvatarFailed(false);
    trackEvent("analyze_submit", { locale, is_demo: DEMO_PROFILES.some((p) => p.handle === cleaned.replace(/^@/, "")) });
    try {
      const res = await fetch(
        `/api/analyze?username=${encodeURIComponent(cleaned)}&locale=${encodeURIComponent(locale)}`,
      );
      const data = (await res.json()) as AnalyzeResponse;
      setResult(data);
      trackEvent("analyze_result", {
        status: data.status,
        locale,
        followers: data.profile?.followers || 0,
        has_reels: (data.meta?.totalReels || 0) > 0,
      });
      setTimeout(() => {
        resultRef.current?.scrollIntoView({ behavior: "smooth", block: "nearest" });
      }, 80);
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

      {loading && (
        <div
          className="result-card"
          role="status"
          aria-live="polite"
          style={{ textAlign: "center", padding: "22px 18px" }}
        >
          <div style={{ fontSize: 14, fontWeight: 700, color: "var(--primary)", marginBottom: 8 }}>
            <span>{LOADING_STEPS[loadingStep]}</span>
          </div>
          <div
            style={{
              height: 6,
              maxWidth: 320,
              margin: "0 auto",
              borderRadius: 999,
              background: "var(--surface-muted)",
              overflow: "hidden",
            }}
          >
            <div
              style={{
                height: "100%",
                width: loadingStep === 0 ? "35%" : loadingStep === 1 ? "72%" : "92%",
                background: "var(--primary)",
                borderRadius: 999,
                transition: "width 0.8s ease",
              }}
            />
          </div>
        </div>
      )}

      {!loading && result && (
        <div ref={resultRef} className="result-card" role="region" aria-live="polite">
          {result.profile ? (
            <>
              <div className="result-head">
                <div className="profile-ident">
                  {(result.meta?.avatarUrl || result.profile.avatarUrl) && !avatarFailed ? (
                    <img
                      src={result.meta?.avatarUrl || result.profile.avatarUrl}
                      alt={`@${result.profile.handle}`}
                      width={48}
                      height={48}
                      onError={() => setAvatarFailed(true)}
                      style={{
                        width: 48,
                        height: 48,
                        borderRadius: "50%",
                        objectFit: "cover",
                        border: "2px solid var(--border-strong)",
                        flexShrink: 0,
                      }}
                    />
                  ) : (
                    <span className="avatar-circle" style={{ background: result.profile.avatarBg }}>
                      <span>{result.profile.avatarInitials}</span>
                    </span>
                  )}
                  <div>
                    <div style={{ display: "flex", alignItems: "center", gap: 8, flexWrap: "wrap" }}>
                      <strong style={{ fontSize: 18 }} dir="ltr" className="notranslate" translate="no">
                        @{result.profile.handle}
                      </strong>
                      <span className="badge" style={{ marginBottom: 0 }}>
                        <span>{result.status === "demo" ? t.demoBadge : t.liveBadge}</span>
                      </span>
                    </div>
                    <div style={{ fontSize: 14, color: "var(--text-secondary)", marginTop: 2 }}>
                      {result.profile.displayName}
                    </div>
                  </div>
                </div>
                <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
                  <Link
                    href={localizePath(
                      `/sample-report?handle=${encodeURIComponent(result.profile.handle)}`,
                      locale,
                    )}
                    className="btn btn-primary btn-sm"
                  >
                    <span>{t.openFullReport}</span>
                  </Link>
                  {result.status === "live" && !result.unlocked && (
                    <Link
                      href={localizePath(
                        `/pricing?handle=${encodeURIComponent(result.profile.handle)}`,
                        locale,
                      )}
                      className="btn btn-secondary btn-sm"
                    >
                      <span>Unlock Full Activity →</span>
                    </Link>
                  )}
                </div>
              </div>

              <div className="kpi-grid-4">
                <div className="kpi-box">
                  <div className="kpi-label">{t.kpiFollowers}</div>
                  <div
                    className="kpi-value notranslate"
                    translate="no"
                    title={result.profile.followers.toLocaleString("en-US")}
                  >
                    <span>{formatCompactNumber(result.profile.followers)}</span>
                  </div>
                </div>
                <div className="kpi-box">
                  <div className="kpi-label">{t.kpiEngagement}</div>
                  <div className="kpi-value notranslate" translate="no">
                    <span>{result.profile.engagementRate}%</span>
                  </div>
                </div>
                <div className="kpi-box">
                  <div className="kpi-label">
                    {result.status === "live" && (result.meta?.avgLikes || 0) > 0
                      ? "AVG LIKES / REEL"
                      : t.kpiNewFollows}
                  </div>
                  <div
                    className="kpi-value notranslate"
                    translate="no"
                    style={{ color: "var(--success)" }}
                    dir="ltr"
                  >
                    <span>
                      {result.status === "live" && (result.meta?.avgLikes || 0) > 0
                        ? formatCompactNumber(result.meta?.avgLikes || 0)
                        : `+${formatCompactNumber(result.profile.weeklyNewFollows)}`}
                    </span>
                  </div>
                </div>
                <div className="kpi-box">
                  <div className="kpi-label">
                    {result.status === "live" ? "FOLLOWING" : t.kpiUnfollows}
                  </div>
                  <div
                    className="kpi-value notranslate"
                    translate="no"
                    style={{ color: result.status === "live" ? "var(--text)" : "var(--danger)" }}
                    dir="ltr"
                  >
                    <span>
                      {result.status === "live"
                        ? formatCompactNumber(result.profile.following)
                        : `-${formatCompactNumber(result.profile.weeklyUnfollows)}`}
                    </span>
                  </div>
                </div>
              </div>

              <div style={{ marginTop: 18 }}>
                <div style={{ fontSize: 13, fontWeight: 700, color: "var(--primary)", marginBottom: 6 }}>
                  {t.aiHighlightTitle}
                </div>
                <p style={{ margin: 0, fontSize: 14, color: "var(--text-secondary)", lineHeight: 1.55 }}>
                  {result.profile.aiSummary[0]}
                </p>
                {result.status === "live" && !result.unlocked && (result.meta?.lockedReelsCount || 0) > 0 && (
                  <div
                    style={{
                      marginTop: 12,
                      padding: "10px 14px",
                      borderRadius: 12,
                      background: "var(--primary-soft)",
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "space-between",
                      gap: 12,
                      flexWrap: "wrap",
                      fontSize: 13.5,
                    }}
                  >
                    <span>
                      Detected <strong>{result.meta?.totalReels}</strong> public reels &{" "}
                      <strong>{result.meta?.totalTopics}</strong> topical signals for{" "}
                      <strong dir="ltr">@{result.profile.handle}</strong>. Open full report to unlock & track daily changes.
                    </span>
                    <Link
                      href={localizePath(
                        `/sample-report?handle=${encodeURIComponent(result.profile.handle)}`,
                        locale,
                      )}
                      style={{ color: "var(--primary)", fontWeight: 700, textDecoration: "underline" }}
                    >
                      <span>View @{result.profile.handle} →</span>
                    </Link>
                  </div>
                )}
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
                  <div className="quick-chips" style={{ justifyContent: "flex-start", marginTop: 10 }}>
                    <span>Try live public profiles:</span>
                    {["nasa", "nike", "cristiano"].map((sample) => (
                      <button
                        key={sample}
                        type="button"
                        className="chip-btn notranslate"
                        translate="no"
                        onClick={() => {
                          setInput(`@${sample}`);
                          void runAnalyze(sample);
                        }}
                      >
                        <span>@{sample}</span>
                      </button>
                    ))}
                  </div>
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

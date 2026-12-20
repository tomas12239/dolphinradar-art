"use client";

import React, { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { DEMO_PROFILES, type DemoProfileReport } from "@/lib/sample-data";
import { CheckoutButton } from "@/components/CheckoutButton";
import { DEFAULT_LOCALE, localizePath, type Locale } from "@/i18n/config";
import { formatCompactNumber, trackEvent } from "@/lib/analytics";
import type { Messages } from "@/i18n";

type TabId = "overview" | "follows" | "engagements" | "interests";

interface LiveMeta {
  avatarUrl?: string | null;
  isVerified?: boolean;
  isPrivate?: boolean;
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
  reels?: Array<{ code: string; url: string; coverUrl?: string | null; likes: number; comments: number; plays: number; caption: string }>;
  highlights?: Array<{ id: string; title: string; coverUrl: string | null }>;
}

interface SessionState {
  authenticated: boolean;
  user: { email: string; credits_balance: number; plan_id: string } | null;
}

export function SampleReportClient({
  initialHandle,
  locale = DEFAULT_LOCALE,
  t,
  sampleLabels,
}: {
  initialHandle?: string;
  locale?: Locale;
  t: Messages["sampleReport"];
  sampleLabels: Messages["ui"]["sampleLabels"];
}) {
  const cleanedInitial = (initialHandle || "").trim().replace(/^@+/, "").toLowerCase();
  const isInitialDemo = DEMO_PROFILES.some((p) => p.handle.toLowerCase() === cleanedInitial);
  const wantsLiveReport = Boolean(cleanedInitial && !isInitialDemo);

  const defaultProfile =
    DEMO_PROFILES.find((p) => p.handle.toLowerCase() === cleanedInitial) || DEMO_PROFILES[0];
  const [selectedHandle, setSelectedHandle] = useState(defaultProfile.handle);
  const [liveHandle, setLiveHandle] = useState<string | null>(wantsLiveReport ? cleanedInitial : null);
  const [liveLoading, setLiveLoading] = useState<boolean>(wantsLiveReport);
  const [liveProfile, setLiveProfile] = useState<DemoProfileReport | null>(null);
  const [liveMeta, setLiveMeta] = useState<LiveMeta | null>(null);
  const [liveUnlocked, setLiveUnlocked] = useState<boolean>(false);
  const [liveError, setLiveError] = useState<string | null>(null);
  const [unlocking, setUnlocking] = useState(false);
  const [unlockNotice, setUnlockNotice] = useState<string | null>(null);
  const [avatarFailed, setAvatarFailed] = useState(false);
  const [failedCovers, setFailedCovers] = useState<Record<string, boolean>>({});
  const [quickLookupInput, setQuickLookupInput] = useState("");
  const [session, setSession] = useState<SessionState>({ authenticated: false, user: null });

  const [activeTab, setActiveTab] = useState<TabId>("overview");
  const [followFilter, setFollowFilter] = useState<"all" | "followed" | "unfollowed">("all");
  const [exported, setExported] = useState(false);

  useEffect(() => {
    fetch("/api/auth/session", { cache: "no-store" })
      .then((r) => r.json() as Promise<SessionState>)
      .then((d) => setSession(d))
      .catch(() => {});
  }, []);

  useEffect(() => {
    if (!liveHandle) return;
    let alive = true;
    setLiveLoading(true);
    setLiveError(null);
    setAvatarFailed(false);
    setFailedCovers({});
    fetch(`/api/analyze?username=${encodeURIComponent(liveHandle)}&locale=${encodeURIComponent(locale)}`, {
      cache: "no-store",
    })
      .then((r) => r.json() as Promise<{ status: string; profile?: DemoProfileReport; unlocked?: boolean; meta?: LiveMeta; message?: string }>)
      .then((data) => {
        if (!alive) return;
        if (data.status === "live" && data.profile) {
          setLiveProfile(data.profile);
          setLiveMeta(data.meta || null);
          setLiveUnlocked(Boolean(data.unlocked));
          trackEvent("report_view", {
            mode: data.unlocked ? "live_unlocked" : "live_locked",
            handle: data.profile.handle,
            locale,
          });
        } else {
          setLiveError(data.message || `Could not load live public data for @${liveHandle}.`);
        }
      })
      .catch(() => {
        if (alive) setLiveError(`Network error while loading @${liveHandle}.`);
      })
      .finally(() => {
        if (alive) setLiveLoading(false);
      });
    return () => {
      alive = false;
    };
  }, [liveHandle, locale]);

  const isLiveMode = Boolean(liveHandle && liveProfile);
  const profile: DemoProfileReport = useMemo(() => {
    if (liveHandle && liveProfile) return liveProfile;
    return DEMO_PROFILES.find((p) => p.handle === selectedHandle) || DEMO_PROFILES[0];
  }, [liveHandle, liveProfile, selectedHandle]);

  const filteredFollows = useMemo(() => {
    if (followFilter === "all") return profile.recentFollows;
    return profile.recentFollows.filter((f) => f.action === followFilter);
  }, [profile, followFilter]);

  const maxLikes = useMemo(
    () => Math.max(...profile.weeklyActivity.map((d) => d.likes), 1),
    [profile],
  );

  async function handleUnlockWithCredits() {
    if (!liveProfile || unlocking) return;
    setUnlocking(true);
    setUnlockNotice(null);
    trackEvent("report_unlock_click", { method: "credits", handle: liveProfile.handle, locale });
    try {
      const res = await fetch("/api/workspace/scan", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ handle: liveProfile.handle }),
      });
      const json = (await res.json().catch(() => ({}))) as {
        ok?: boolean;
        code?: string;
        message?: string;
        profile?: DemoProfileReport;
        meta?: LiveMeta;
        credits_balance?: number;
      };
      if (res.ok && json.ok && json.profile) {
        setLiveProfile(json.profile);
        setLiveMeta(json.meta || null);
        setLiveUnlocked(true);
        setUnlockNotice(
          `Unlocked @${json.profile.handle} and added to your Tracking Workspace (-5 credits). Remaining balance: ${json.credits_balance ?? 0} credits.`,
        );
        if (typeof json.credits_balance === "number" && session.user) {
          setSession({
            ...session,
            user: { ...session.user, credits_balance: json.credits_balance },
          });
        }
      } else {
        setUnlockNotice(json.message || "Upgrade below to unlock full report & continuous tracking.");
      }
    } catch {
      setUnlockNotice("Network error while unlocking report. Please try again.");
    } finally {
      setUnlocking(false);
    }
  }

  function translateDay(day: string): string {
    return (sampleLabels.days as Record<string, string>)[day] || day;
  }

  function translateType(type: "Like" | "Comment" | "Reel Interaction"): string {
    if (type === "Like") return sampleLabels.typeLike;
    if (type === "Comment") return sampleLabels.typeComment;
    return sampleLabels.typeReel;
  }

  function translateTrend(trend: "rising" | "steady" | "new"): string {
    if (trend === "rising") return sampleLabels.trendRising;
    if (trend === "new") return sampleLabels.trendNew;
    return sampleLabels.trendSteady;
  }

  function handleExportCsv() {
    const rows = isLiveMode
      ? [
          ["Handle", "Metric / Reel", "Details", "Engagement / Snippet"],
          ["@" + profile.handle, "Followers", String(profile.followers), `Engagement ${profile.engagementRate}%`],
          ["@" + profile.handle, "Following", String(profile.following), `Delta ${liveMeta?.followingDelta ?? 0}`],
          ...profile.recentEngagements.map((e) => [
            e.targetHandle,
            e.topic,
            e.detectedAt,
            e.snippet,
          ]),
        ]
      : [
          t.csvHeaders,
          ...profile.recentFollows.map((f) => [
            `@${f.handle}`,
            f.displayName,
            f.category,
            f.action === "followed" ? t.follows.statusFollowed : t.follows.statusUnfollowed,
            f.detectedAt,
            f.followers,
            f.mutualSignal ? t.csvYes : t.csvNo,
          ]),
        ];
    const csv = rows
      .map((r) => r.map((v) => `"${String(v).replace(/"/g, '""')}"`).join(","))
      .join("\n");
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `dolphinradar-${profile.handle}-report.csv`;
    a.click();
    URL.revokeObjectURL(url);
    setExported(true);
    setTimeout(() => setExported(false), 3000);
  }

  const signInHref = `${localizePath("/auth/signin", locale)}?callbackUrl=${encodeURIComponent(
    localizePath(`/sample-report?handle=${encodeURIComponent(profile.handle)}`, locale),
  )}`;
  const pricingHref = localizePath(`/pricing?handle=${encodeURIComponent(profile.handle)}`, locale);
  const workspaceHref = localizePath("/workspace", locale);

  return (
    <div className="dashboard-shell">
      <div className="dashboard-topbar">
        <div style={{ display: "flex", flexWrap: "wrap", alignItems: "center", gap: 10 }}>
          {liveHandle && (
            <button
              type="button"
              translate="no"
              className="tab-btn active notranslate"
              onClick={() => {}}
            >
              <span>Live: @{liveHandle}</span>
            </button>
          )}
          <span style={{ fontSize: 13, fontWeight: 700, color: "var(--text-muted)" }}>
            {t.demoProfileLabel}
          </span>
          {DEMO_PROFILES.map((item) => (
            <button
              key={item.handle}
              type="button"
              translate="no"
              className={`tab-btn notranslate${!liveHandle && item.handle === profile.handle ? " active" : ""}`}
              onClick={() => {
                setLiveHandle(null);
                setSelectedHandle(item.handle);
              }}
            >
              <span>@{item.handle}</span>
            </button>
          ))}
        </div>
        <div style={{ display: "flex", gap: 8, flexWrap: "wrap", alignItems: "center" }}>
          <form
            onSubmit={(e) => {
              e.preventDefault();
              const next = quickLookupInput.trim().replace(/^@+/, "").toLowerCase();
              if (!next) return;
              setLiveHandle(next);
              setQuickLookupInput("");
            }}
            style={{ display: "inline-flex", gap: 6, alignItems: "center" }}
          >
            <input
              type="text"
              value={quickLookupInput}
              onChange={(e) => setQuickLookupInput(e.target.value)}
              placeholder="Check @username..."
              aria-label="Check another Instagram username"
              style={{
                border: "1px solid var(--border-strong)",
                borderRadius: 10,
                padding: "6px 10px",
                fontSize: 13,
                width: 155,
                background: "#fff",
              }}
            />
            <button type="submit" className="btn btn-outline btn-sm">
              <span>Analyze</span>
            </button>
          </form>
          <button type="button" className="btn btn-secondary btn-sm" onClick={handleExportCsv}>
            <span>{exported ? t.exportCsvDone : t.exportCsvIdle}</span>
          </button>
          {isLiveMode && liveUnlocked && (
            <Link href={workspaceHref} className="btn btn-primary btn-sm">
              <span>Workspace →</span>
            </Link>
          )}
        </div>
      </div>

      {liveLoading ? (
        <div style={{ padding: 36, textAlign: "center" }}>
          <p style={{ margin: 0, fontWeight: 600, color: "var(--primary)" }}>
            <span>Loading live public Instagram snapshot for @{liveHandle}...</span>
          </p>
        </div>
      ) : liveError && liveHandle && !liveProfile ? (
        <div style={{ padding: 28, textAlign: "center", display: "grid", gap: 12 }}>
          <p style={{ margin: 0, color: "#dc2626", fontWeight: 600 }}>{liveError}</p>
          <div>
            <button
              type="button"
              className="btn btn-secondary btn-sm"
              onClick={() => setLiveHandle(null)}
            >
              <span>Switch to Interactive Demo Report</span>
            </button>
          </div>
        </div>
      ) : (
        <div style={{ padding: "24px" }}>
          <div className="result-head" style={{ marginBottom: 20 }}>
            <div className="profile-ident">
              {isLiveMode && liveMeta?.avatarUrl && !avatarFailed ? (
                <img
                  src={liveMeta.avatarUrl}
                  alt={`@${profile.handle}`}
                  width={56}
                  height={56}
                  onError={() => setAvatarFailed(true)}
                  style={{
                    width: 56,
                    height: 56,
                    borderRadius: "50%",
                    objectFit: "cover",
                    border: "2px solid var(--border-strong)",
                    flexShrink: 0,
                  }}
                />
              ) : (
                <span className="avatar-circle" style={{ background: profile.avatarBg }}>
                  <span>{profile.avatarInitials}</span>
                </span>
              )}
              <div>
                <div style={{ display: "flex", alignItems: "center", gap: 8, flexWrap: "wrap" }}>
                  <strong style={{ fontSize: 20 }} dir="ltr" className="notranslate" translate="no">
                    @{profile.handle}
                  </strong>
                  <span className="badge" style={{ marginBottom: 0 }}>
                    <span>{isLiveMode ? (liveUnlocked ? "Unlocked Live Report" : "Live Preview") : profile.category}</span>
                  </span>
                </div>
                <div style={{ fontSize: 14, color: "var(--text-secondary)", marginTop: 4 }}>
                  {profile.bio}
                </div>
              </div>
            </div>
            <div style={{ fontSize: 13, color: "var(--text-muted)", textAlign: "end" }}>
              <div>{t.peakWindowLabel}</div>
              <strong style={{ color: "var(--text)" }} dir="ltr">
                {profile.activeWindow}
              </strong>
            </div>
          </div>

          <div className="kpi-grid-4" style={{ marginBottom: 24 }}>
            <div className="kpi-box">
              <div className="kpi-label">{t.kpiFollowers}</div>
              <div
                className="kpi-value notranslate"
                translate="no"
                title={profile.followers.toLocaleString("en-US")}
              >
                <span>{formatCompactNumber(profile.followers)}</span>
              </div>
            </div>
            <div className="kpi-box">
              <div className="kpi-label">{t.kpiFollowing}</div>
              <div
                className="kpi-value notranslate"
                translate="no"
                title={profile.following.toLocaleString("en-US")}
              >
                <span>{formatCompactNumber(profile.following)}</span>
              </div>
            </div>
            <div className="kpi-box">
              <div className="kpi-label">{t.kpiEngagement}</div>
              <div className="kpi-value notranslate" translate="no">
                <span>{profile.engagementRate}%</span>
              </div>
            </div>
            <div className="kpi-box">
              <div className="kpi-label">
                {isLiveMode && (liveMeta?.avgLikes || 0) > 0 ? "AVG LIKES / REEL" : t.kpiDelta}
              </div>
              <div className="kpi-value notranslate" translate="no" style={{ color: "var(--success)" }} dir="ltr">
                <span>
                  {isLiveMode && (liveMeta?.avgLikes || 0) > 0
                    ? formatCompactNumber(liveMeta?.avgLikes || 0)
                    : `+${profile.weeklyNewFollows} / -${profile.weeklyUnfollows}`}
                </span>
              </div>
            </div>
          </div>

          {unlockNotice && (
            <div
              role="status"
              style={{
                marginBottom: 18,
                padding: "12px 16px",
                borderRadius: 12,
                background: liveUnlocked ? "#ecfdf5" : "#fef2f2",
                border: `1px solid ${liveUnlocked ? "#a7f3d0" : "#fecaca"}`,
                color: liveUnlocked ? "#065f46" : "#991b1b",
                fontSize: 13.5,
                fontWeight: 600,
              }}
            >
              <span>{unlockNotice}</span>
            </div>
          )}

          {/* Direct Paywall / Unlock Panel for real searched IG handles */}
          {isLiveMode && !liveUnlocked && (
            <div
              style={{
                marginBottom: 24,
                padding: 20,
                borderRadius: 16,
                border: "2px solid var(--primary)",
                background: "linear-gradient(135deg, rgba(114,92,255,0.06) 0%, rgba(167,139,250,0.08) 100%)",
                display: "grid",
                gap: 14,
              }}
            >
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", gap: 16, flexWrap: "wrap" }}>
                <div style={{ flex: "1 1 300px" }}>
                  <span className="badge" style={{ marginBottom: 8 }}>
                    <span>Full Activity & Continuous Tracking Ready</span>
                  </span>
                  <h3 style={{ margin: "0 0 6px", fontSize: 19 }}>
                    Unlock Full Report & Daily Follow Tracking for <span dir="ltr">@{profile.handle}</span>
                  </h3>
                  <p style={{ margin: 0, fontSize: 14, color: "var(--text-secondary)", lineHeight: 1.55 }}>
                    Previewing 2 of <strong>{liveMeta?.totalReels || 0}</strong> detected public reels and 3 of{" "}
                    <strong>{liveMeta?.totalTopics || 0}</strong> interest topics. Unlock all reels, Story Highlights,
                    CSV exports, and continuous snapshot tracking to monitor follow/unfollow deltas over time.
                  </p>
                </div>

                <div style={{ flex: "0 1 280px", display: "grid", gap: 10 }}>
                  {session.authenticated && (session.user?.credits_balance || 0) >= 5 ? (
                    <button
                      type="button"
                      className="btn btn-primary"
                      disabled={unlocking}
                      onClick={handleUnlockWithCredits}
                      style={{ minHeight: 50, fontWeight: 800 }}
                    >
                      <span>
                        {unlocking
                          ? "Unlocking..."
                          : `Unlock @${profile.handle} Now (-5 Credits)`}
                      </span>
                    </button>
                  ) : (
                    <>
                      <CheckoutButton
                        productId="quick_pass"
                        provider="stripe"
                        label={`Unlock @${profile.handle} · $4.99`}
                        sublabel="One-Time Pass (100 Credits) · Apple Pay / Google Pay / Card"
                        locale={locale}
                        targetHandle={profile.handle}
                        className="btn btn-primary"
                        style={{ width: "100%" }}
                      />
                      {!session.authenticated && (
                        <Link
                          href={signInHref}
                          className="btn btn-outline btn-sm"
                          style={{ width: "100%", textAlign: "center" }}
                        >
                          <span>Or Sign in with Google (20 Free Credits)</span>
                        </Link>
                      )}
                      <Link
                        href={pricingHref}
                        style={{
                          fontSize: 12.5,
                          fontWeight: 600,
                          color: "var(--primary)",
                          textAlign: "center",
                          textDecoration: "underline",
                        }}
                      >
                        <span>Compare Monthly & Annual Plans →</span>
                      </Link>
                    </>
                  )}
                </div>
              </div>
            </div>
          )}

          {isLiveMode && liveMeta?.highlights && liveMeta.highlights.length > 0 && (
            <div
              style={{
                marginBottom: 22,
                padding: "14px 16px",
                borderRadius: 14,
                border: "1px solid var(--border-strong)",
                background: "var(--surface)",
              }}
            >
              <div style={{ fontSize: 12.5, fontWeight: 700, color: "var(--text-muted)", marginBottom: 10 }}>
                <span>
                  STORY HIGHLIGHTS ({liveMeta.highlightsCount || liveMeta.highlights.length} DETECTED)
                </span>
              </div>
              <div style={{ display: "flex", gap: 14, overflowX: "auto", paddingBottom: 4 }}>
                {liveMeta.highlights.map((hl) => (
                  <div
                    key={hl.id}
                    style={{
                      display: "grid",
                      justifyItems: "center",
                      gap: 6,
                      minWidth: 74,
                      maxWidth: 84,
                      textAlign: "center",
                    }}
                  >
                    {hl.coverUrl && !failedCovers[`hl_${hl.id}`] ? (
                      <img
                        src={hl.coverUrl}
                        alt={hl.title}
                        width={54}
                        height={54}
                        onError={() =>
                          setFailedCovers((prev) => ({ ...prev, [`hl_${hl.id}`]: true }))
                        }
                        style={{
                          width: 54,
                          height: 54,
                          borderRadius: "50%",
                          objectFit: "cover",
                          border: "2px solid var(--primary)",
                          padding: 2,
                          background: "#fff",
                        }}
                      />
                    ) : (
                      <span
                        className="avatar-circle"
                        style={{ width: 54, height: 54, fontSize: 14, background: profile.avatarBg }}
                      >
                        <span>{hl.title.slice(0, 2).toUpperCase()}</span>
                      </span>
                    )}
                    <span
                      style={{
                        fontSize: 11.5,
                        color: "var(--text-secondary)",
                        lineHeight: 1.25,
                        overflow: "hidden",
                        textOverflow: "ellipsis",
                        whiteSpace: "nowrap",
                        maxWidth: 82,
                      }}
                    >
                      {hl.title}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          )}

          <div className="tab-bar" role="tablist" aria-label={t.tabsAria} style={{ marginBottom: 22 }}>
            {[
              { id: "overview" as const, label: t.tabs.overview },
              { id: "follows" as const, label: t.tabs.follows },
              { id: "engagements" as const, label: t.tabs.engagements },
              { id: "interests" as const, label: t.tabs.interests },
            ].map((tab) => (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={activeTab === tab.id}
                className={`tab-btn${activeTab === tab.id ? " active" : ""}`}
                onClick={() => setActiveTab(tab.id)}
              >
                <span>{tab.label}</span>
              </button>
            ))}
          </div>

          {activeTab === "overview" && (
            <div className="grid-2">
              <div className="card" style={{ boxShadow: "none" }}>
                <span className="badge">{t.overview.aiBadge}</span>
                <h3>{t.overview.aiTitle}</h3>
                <ul className="bullet-list">
                  {profile.aiSummary.map((line) => (
                    <li key={line}>
                      <span className="bullet-dot">•</span>
                      <span>{line}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="card" style={{ boxShadow: "none" }}>
                <span className="badge">{t.overview.cadenceBadge}</span>
                <h3>{t.overview.cadenceTitle}</h3>
                {profile.weeklyActivity.length > 0 ? (
                  <div className="bar-chart" aria-label={t.overview.chartAria}>
                    {profile.weeklyActivity.map((day) => {
                      const pct = Math.max(14, Math.round((day.likes / maxLikes) * 100));
                      return (
                        <div key={day.day} className="bar-col">
                          <span style={{ fontSize: 12, fontWeight: 700, color: "var(--primary)" }}>
                            {day.likes}
                          </span>
                          <div className="bar-track">
                            <div className="bar-fill" style={{ height: `${pct}%` }} />
                          </div>
                          <span className="bar-label">{translateDay(day.day)}</span>
                        </div>
                      );
                    })}
                  </div>
                ) : (
                  <p style={{ margin: 0, color: "var(--text-secondary)", fontSize: 14 }}>
                    Baseline snapshot saved. Refresh inside your Workspace to build a multi-day activity cadence chart for @{profile.handle}.
                  </p>
                )}
              </div>
            </div>
          )}

          {activeTab === "follows" && (
            <div>
              {filteredFollows.length > 0 ? (
                <>
                  <div style={{ display: "flex", gap: 8, marginBottom: 14, flexWrap: "wrap" }}>
                    {(["all", "followed", "unfollowed"] as const).map((f) => (
                      <button
                        key={f}
                        type="button"
                        className="chip-btn"
                        style={
                          followFilter === f
                            ? { background: "var(--primary)", color: "#fff", borderColor: "var(--primary)" }
                            : undefined
                        }
                        onClick={() => setFollowFilter(f)}
                      >
                        {f === "all"
                          ? t.follows.filterAll
                          : f === "followed"
                            ? t.follows.filterFollowed
                            : t.follows.filterUnfollowed}
                      </button>
                    ))}
                  </div>
                  <div className="table-wrap">
                    <table className="data-table">
                      <thead>
                        <tr>
                          <th>{t.follows.colAccount}</th>
                          <th>{t.follows.colCategory}</th>
                          <th>{t.follows.colEvent}</th>
                          <th>{t.follows.colFollowers}</th>
                          <th>{t.follows.colDetected}</th>
                        </tr>
                      </thead>
                      <tbody>
                        {filteredFollows.map((row) => (
                          <tr key={`${row.handle}-${row.detectedAt}`}>
                            <td>
                              <strong dir="ltr">@{row.handle}</strong>
                              <div style={{ fontSize: 12, color: "var(--text-muted)" }}>
                                {row.displayName}
                              </div>
                            </td>
                            <td>{row.category}</td>
                            <td>
                              <span
                                className={`badge ${row.action === "followed" ? "badge-success" : "badge-danger"}`}
                                style={{ marginBottom: 0 }}
                              >
                                {row.action === "followed"
                                  ? t.follows.statusFollowed
                                  : t.follows.statusUnfollowed}
                              </span>
                            </td>
                            <td>{row.followers}</td>
                            <td style={{ color: "var(--text-muted)" }}>{row.detectedAt}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </>
              ) : (
                <div className="card" style={{ boxShadow: "none", textAlign: "center", padding: 28 }}>
                  <h3 style={{ marginTop: 0 }}>Continuous Follow & Unfollow Tracking for @{profile.handle}</h3>
                  <p style={{ color: "var(--text-secondary)", maxWidth: 560, margin: "0 auto 16px" }}>
                    Public follower/following snapshot count: <strong>{liveMeta?.snapshotsCount || 1}</strong>.
                    Observed change so far:{" "}
                    <strong>
                      {(liveMeta?.followersDelta || 0) >= 0 ? "+" : ""}
                      {formatCompactNumber(liveMeta?.followersDelta || 0)} followers
                    </strong>{" "}
                    /{" "}
                    <strong>
                      {(liveMeta?.followingDelta || 0) >= 0 ? "+" : ""}
                      {formatCompactNumber(liveMeta?.followingDelta || 0)} following
                    </strong>. Add @{profile.handle} to your Tracking Workspace to record ongoing follow shifts.
                  </p>
                  <Link href={liveUnlocked ? workspaceHref : pricingHref} className="btn btn-primary btn-sm">
                    <span>{liveUnlocked ? "Open Tracking Workspace →" : "Start Tracking This Account →"}</span>
                  </Link>
                </div>
              )}
            </div>
          )}

          {activeTab === "engagements" && (
            <div style={{ display: "grid", gap: 16 }}>
              <div className="grid-2">
                {profile.recentEngagements.map((item, idx) => {
                  const reelObj = isLiveMode ? liveMeta?.reels?.[idx] : undefined;
                  const reelUrl = reelObj?.url;
                  const coverUrl = reelObj?.coverUrl;
                  return (
                    <div
                      key={`${item.targetHandle}-${item.detectedAt}-${idx}`}
                      className="card"
                      style={{ boxShadow: "none", display: "grid", gap: 10 }}
                    >
                      {coverUrl && !failedCovers[`reel_${reelObj?.code || idx}`] && (
                        <img
                          src={coverUrl}
                          alt={item.topic}
                          onError={() =>
                            setFailedCovers((prev) => ({
                              ...prev,
                              [`reel_${reelObj?.code || idx}`]: true,
                            }))
                          }
                          style={{
                            width: "100%",
                            height: 170,
                            objectFit: "cover",
                            borderRadius: 10,
                            border: "1px solid var(--border-strong)",
                          }}
                        />
                      )}
                      <div style={{ display: "flex", justifyContent: "space-between", gap: 8, flexWrap: "wrap" }}>
                        <span className="badge" style={{ marginBottom: 0 }}>
                          {translateType(item.type)}
                        </span>
                        <span style={{ fontSize: 12, color: "var(--text-muted)" }}>{item.detectedAt}</span>
                      </div>
                      <h3 style={{ fontSize: 17, margin: 0 }}>{item.topic}</h3>
                      <p style={{ margin: 0 }}>{item.snippet}</p>
                      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 8 }}>
                        <span style={{ fontSize: 13, fontWeight: 600, color: "var(--primary)" }}>
                          {t.engagements.targetPrefix} <span dir="ltr">{item.targetHandle}</span>
                        </span>
                        {reelUrl && (
                          <a
                            href={reelUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            style={{ fontSize: 12.5, fontWeight: 700, color: "var(--primary)", textDecoration: "underline" }}
                          >
                            Open Reel ↗
                          </a>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
              {isLiveMode && !liveUnlocked && (liveMeta?.lockedReelsCount || 0) > 0 && (
                <div
                  className="card"
                  style={{
                    boxShadow: "none",
                    textAlign: "center",
                    borderStyle: "dashed",
                    borderColor: "var(--primary)",
                  }}
                >
                  <p style={{ margin: "0 0 12px", fontWeight: 700 }}>
                    +{liveMeta?.lockedReelsCount} more public reels & engagement breakdowns locked for @{profile.handle}
                  </p>
                  <Link href={pricingHref} className="btn btn-primary btn-sm">
                    <span>Unlock All Reels & Exports →</span>
                  </Link>
                </div>
              )}
            </div>
          )}

          {activeTab === "interests" && (
            <div className="card" style={{ boxShadow: "none" }}>
              <span className="badge">{t.interests.badge}</span>
              <h3>{t.interests.title}</h3>
              <p style={{ marginBottom: 18 }}>{t.interests.subtitle}</p>
              <div className="tag-cloud">
                {profile.interestCloud.map((tag) => (
                  <span
                    key={tag.label}
                    className="cloud-pill"
                    style={{ fontSize: Math.max(13, Math.round(12 + tag.weight / 18)) }}
                  >
                    <span>{tag.label}</span>
                    <span
                      style={{
                        fontSize: 11,
                        padding: "2px 7px",
                        borderRadius: 999,
                        background:
                          tag.trend === "rising"
                            ? "var(--success-soft)"
                            : tag.trend === "new"
                              ? "var(--primary-soft)"
                              : "var(--surface-muted)",
                        color:
                          tag.trend === "rising"
                            ? "var(--success)"
                            : tag.trend === "new"
                              ? "var(--primary)"
                              : "var(--text-muted)",
                      }}
                    >
                      {tag.weight}% · {translateTrend(tag.trend)}
                    </span>
                  </span>
                ))}
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}

"use client";

import React, { useMemo, useState } from "react";
import { DEMO_PROFILES, type DemoProfileReport } from "@/lib/sample-data";
import type { Messages } from "@/i18n";

type TabId = "overview" | "follows" | "engagements" | "interests";

export function SampleReportClient({
  initialHandle,
  t,
  sampleLabels,
}: {
  initialHandle?: string;
  t: Messages["sampleReport"];
  sampleLabels: Messages["ui"]["sampleLabels"];
}) {
  const defaultProfile =
    DEMO_PROFILES.find((p) => p.handle === initialHandle) || DEMO_PROFILES[0];
  const [selectedHandle, setSelectedHandle] = useState(defaultProfile.handle);
  const [activeTab, setActiveTab] = useState<TabId>("overview");
  const [followFilter, setFollowFilter] = useState<"all" | "followed" | "unfollowed">("all");
  const [exported, setExported] = useState(false);

  const profile: DemoProfileReport = useMemo(
    () => DEMO_PROFILES.find((p) => p.handle === selectedHandle) || DEMO_PROFILES[0],
    [selectedHandle],
  );

  const filteredFollows = useMemo(() => {
    if (followFilter === "all") return profile.recentFollows;
    return profile.recentFollows.filter((f) => f.action === followFilter);
  }, [profile, followFilter]);

  const maxLikes = useMemo(
    () => Math.max(...profile.weeklyActivity.map((d) => d.likes), 1),
    [profile],
  );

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
    const rows = [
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
    a.download = `dolphinradar-${profile.handle}-sample-report.csv`;
    a.click();
    URL.revokeObjectURL(url);
    setExported(true);
    setTimeout(() => setExported(false), 3000);
  }

  return (
    <div className="dashboard-shell">
      <div className="dashboard-topbar">
        <div style={{ display: "flex", flexWrap: "wrap", alignItems: "center", gap: 10 }}>
          <span style={{ fontSize: 13, fontWeight: 700, color: "var(--text-muted)" }}>
            {t.demoProfileLabel}
          </span>
          {DEMO_PROFILES.map((item) => (
            <button
              key={item.handle}
              type="button"
              translate="no"
              className={`tab-btn notranslate${item.handle === profile.handle ? " active" : ""}`}
              onClick={() => setSelectedHandle(item.handle)}
            >
              <span>@{item.handle}</span>
            </button>
          ))}
        </div>
        <button type="button" className="btn btn-secondary btn-sm" onClick={handleExportCsv}>
          <span>{exported ? t.exportCsvDone : t.exportCsvIdle}</span>
        </button>
      </div>

      <div style={{ padding: "24px" }}>
        <div className="result-head" style={{ marginBottom: 20 }}>
          <div className="profile-ident">
            <span className="avatar-circle" style={{ background: profile.avatarBg }}>
              {profile.avatarInitials}
            </span>
            <div>
              <div style={{ display: "flex", alignItems: "center", gap: 8, flexWrap: "wrap" }}>
                <strong style={{ fontSize: 20 }} dir="ltr">
                  @{profile.handle}
                </strong>
                <span className="badge" style={{ marginBottom: 0 }}>
                  {profile.category}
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
            <div className="kpi-value">{profile.followers.toLocaleString()}</div>
          </div>
          <div className="kpi-box">
            <div className="kpi-label">{t.kpiFollowing}</div>
            <div className="kpi-value">{profile.following.toLocaleString()}</div>
          </div>
          <div className="kpi-box">
            <div className="kpi-label">{t.kpiEngagement}</div>
            <div className="kpi-value">{profile.engagementRate}%</div>
          </div>
          <div className="kpi-box">
            <div className="kpi-label">{t.kpiDelta}</div>
            <div className="kpi-value" style={{ color: "var(--success)" }} dir="ltr">
              +{profile.weeklyNewFollows} / -{profile.weeklyUnfollows}
            </div>
          </div>
        </div>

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
            </div>
          </div>
        )}

        {activeTab === "follows" && (
          <div>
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
          </div>
        )}

        {activeTab === "engagements" && (
          <div className="grid-2">
            {profile.recentEngagements.map((item) => (
              <div
                key={`${item.targetHandle}-${item.detectedAt}`}
                className="card"
                style={{ boxShadow: "none" }}
              >
                <div style={{ display: "flex", justifyContent: "space-between", gap: 8, marginBottom: 8 }}>
                  <span className="badge" style={{ marginBottom: 0 }}>
                    {translateType(item.type)}
                  </span>
                  <span style={{ fontSize: 12, color: "var(--text-muted)" }}>{item.detectedAt}</span>
                </div>
                <h3 style={{ fontSize: 17 }}>{item.topic}</h3>
                <p style={{ marginBottom: 8 }}>{item.snippet}</p>
                <div style={{ fontSize: 13, fontWeight: 600, color: "var(--primary)" }}>
                  {t.engagements.targetPrefix} <span dir="ltr">{item.targetHandle}</span>
                </div>
              </div>
            ))}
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
    </div>
  );
}

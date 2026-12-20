"use client";

import React, { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { CheckoutButton } from "@/components/CheckoutButton";
import { DEFAULT_LOCALE, localizePath, type Locale } from "@/i18n/config";
import { formatCompactNumber, trackEvent } from "@/lib/analytics";

interface WorkspaceUser {
  uuid: string;
  email: string;
  name: string;
  credits_balance: number;
  plan_id: string;
  signin_provider: string;
}

interface WatchlistItem {
  id: string;
  handle: string;
  display_name?: string | null;
  last_followers: number;
  last_following: number;
  last_engagement_rate: number;
  followers_delta: number;
  following_delta: number;
  last_checked_at: string;
}

interface CreditEntry {
  trans_no: string;
  trans_type: string;
  credits: number;
  created_at: string;
}

export function WorkspaceClient({ locale = DEFAULT_LOCALE }: { locale?: Locale }) {
  const [loading, setLoading] = useState(true);
  const [user, setUser] = useState<WorkspaceUser | null>(null);
  const [watchlist, setWatchlist] = useState<WatchlistItem[]>([]);
  const [creditsLog, setCreditsLog] = useState<CreditEntry[]>([]);
  const [newHandle, setNewHandle] = useState("");
  const [scanningHandle, setScanningHandle] = useState<string | null>(null);
  const [notice, setNotice] = useState<{ kind: "ok" | "err" | "upgrade"; text: string } | null>(null);

  const loadWorkspace = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/workspace", { cache: "no-store" });
      const data = (await res.json()) as {
        authenticated?: boolean;
        user?: WorkspaceUser | null;
        watchlist?: WatchlistItem[];
        creditsLog?: CreditEntry[];
      };
      setUser(data.user || null);
      setWatchlist(data.watchlist || []);
      setCreditsLog(data.creditsLog || []);
    } catch {
      setNotice({ kind: "err", text: "Unable to load workspace right now." });
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadWorkspace();
  }, [loadWorkspace]);

  async function runDeepScan(handleToScan: string, isRefresh = false) {
    const clean = handleToScan.trim().replace(/^@+/, "");
    if (!clean || scanningHandle) return;
    setScanningHandle(clean);
    setNotice(null);
    trackEvent(isRefresh ? "workspace_refresh" : "workspace_track_add", { handle: clean, locale });
    try {
      const res = await fetch("/api/workspace/scan", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ handle: clean }),
      });
      const json = (await res.json().catch(() => ({}))) as {
        ok?: boolean;
        code?: string;
        message?: string;
        credits_balance?: number;
      };
      if (res.status === 402 || json.code === "insufficient_credits") {
        setNotice({
          kind: "upgrade",
          text: json.message || "You need at least 5 credits to run a live deep scan. Upgrade below to continue.",
        });
        return;
      }
      if (!res.ok || !json.ok) {
        setNotice({ kind: "err", text: json.message || `Could not scan @${clean}.` });
        return;
      }
      setNewHandle("");
      setNotice({
        kind: "ok",
        text: `Live snapshot & deep report updated for @${clean} (-5 credits). Balance: ${json.credits_balance ?? 0} credits.`,
      });
      await loadWorkspace();
    } catch {
      setNotice({ kind: "err", text: "Network error during scan. Please retry." });
    } finally {
      setScanningHandle(null);
    }
  }

  async function removeHandle(handle: string) {
    await fetch(`/api/workspace?handle=${encodeURIComponent(handle)}`, { method: "DELETE" });
    await loadWorkspace();
  }

  const signInHref = `${localizePath("/auth/signin", locale)}?callbackUrl=${encodeURIComponent(
    localizePath("/workspace", locale),
  )}`;
  const pricingHref = localizePath("/pricing", locale);

  if (loading) {
    return (
      <div className="card" style={{ padding: 32, textAlign: "center" }}>
        <p style={{ margin: 0 }}>Loading your Instagram Tracking Workspace...</p>
      </div>
    );
  }

  if (!user) {
    return (
      <div className="card" style={{ padding: 32, textAlign: "center", display: "grid", gap: 16 }}>
        <h2 style={{ margin: 0 }}>Sign in to Access Your Tracking Workspace</h2>
        <p style={{ margin: 0, color: "var(--text-secondary)", maxWidth: 520, justifySelf: "center" }}>
          Sign in with Google to receive 20 free welcome credits (4 full deep scans), save public Instagram accounts to
          your watchlist, and track follower & engagement shifts over time.
        </p>
        <div style={{ display: "flex", gap: 12, justifyContent: "center", flexWrap: "wrap" }}>
          <Link href={signInHref} className="btn btn-primary">
            <span>Continue with Google (20 Free Credits)</span>
          </Link>
          <Link href={pricingHref} className="btn btn-secondary">
            <span>View Plans</span>
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div style={{ display: "grid", gap: 24 }}>
      {/* Account Summary */}
      <div className="kpi-grid-4" style={{ marginTop: 0 }}>
        <div className="kpi-box">
          <div className="kpi-label">AVAILABLE CREDITS</div>
          <div className="kpi-value notranslate" translate="no" style={{ color: "var(--primary)" }}>
            <span>{user.credits_balance.toLocaleString("en-US")}</span>
          </div>
        </div>
        <div className="kpi-box">
          <div className="kpi-label">ACTIVE PLAN</div>
          <div className="kpi-value" style={{ textTransform: "capitalize" }}>
            <span>{user.plan_id.replace(/_/g, " ")}</span>
          </div>
        </div>
        <div className="kpi-box">
          <div className="kpi-label">TRACKED PROFILES</div>
          <div className="kpi-value notranslate" translate="no">
            <span>{watchlist.length}</span>
          </div>
        </div>
        <div className="kpi-box">
          <div className="kpi-label">SCAN COST</div>
          <div className="kpi-value notranslate" translate="no">
            <span>5 Credits</span>
          </div>
        </div>
      </div>

      {/* Add Account Form */}
      <div className="card">
        <h2 style={{ margin: "0 0 8px", fontSize: 20 }}>Track & Deep-Scan a Public Instagram Account</h2>
        <p style={{ margin: "0 0 16px", fontSize: 14, color: "var(--text-secondary)" }}>
          Each deep scan fetches live public profile counters, up to 12 recent reels, Story Highlights, and records a
          timestamped snapshot to calculate follower/following deltas (5 credits per scan).
        </p>
        <form
          onSubmit={(e) => {
            e.preventDefault();
            void runDeepScan(newHandle, false);
          }}
          style={{ display: "flex", gap: 10, flexWrap: "wrap" }}
        >
          <input
            type="text"
            value={newHandle}
            onChange={(e) => setNewHandle(e.target.value)}
            placeholder="Enter public Instagram username (e.g. @cristiano)"
            style={{
              flex: "1 1 260px",
              border: "1px solid var(--border-strong)",
              borderRadius: 12,
              padding: "12px 14px",
              fontSize: 15,
            }}
          />
          <button
            type="submit"
            className="btn btn-primary"
            disabled={Boolean(scanningHandle) || !newHandle.trim()}
          >
            <span>{scanningHandle ? `Scanning @${scanningHandle}...` : "Deep Scan (-5 Credits)"}</span>
          </button>
        </form>

        {notice && (
          <div
            role="status"
            style={{
              marginTop: 14,
              padding: "12px 14px",
              borderRadius: 12,
              background: notice.kind === "ok" ? "#ecfdf5" : "#fef2f2",
              border: `1px solid ${notice.kind === "ok" ? "#a7f3d0" : "#fecaca"}`,
              color: notice.kind === "ok" ? "#065f46" : "#991b1b",
              fontSize: 13.5,
              display: "grid",
              gap: 10,
            }}
          >
            <span>{notice.text}</span>
            {notice.kind === "upgrade" && (
              <div style={{ maxWidth: 280 }}>
                <CheckoutButton
                  productId="starter_monthly"
                  label="Upgrade Starter · $14.99/mo"
                  locale={locale}
                  className="btn btn-primary btn-sm"
                  style={{ width: "100%" }}
                />
              </div>
            )}
          </div>
        )}
      </div>

      {/* Tracked Accounts Table */}
      <div className="card">
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 12, flexWrap: "wrap", marginBottom: 14 }}>
          <h2 style={{ margin: 0, fontSize: 20 }}>Your Tracked Watchlist</h2>
          <Link href={pricingHref} className="btn btn-outline btn-sm">
            <span>Add More Credits</span>
          </Link>
        </div>

        {watchlist.length === 0 ? (
          <p style={{ margin: 0, color: "var(--text-secondary)", fontSize: 14 }}>
            No tracked accounts yet. Enter any public Instagram username above to run your first live deep scan.
          </p>
        ) : (
          <div className="table-wrap">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Account</th>
                  <th>Followers</th>
                  <th>Following</th>
                  <th>Engagement</th>
                  <th>Observed Delta</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {watchlist.map((row) => (
                  <tr key={row.id}>
                    <td>
                      <strong dir="ltr" className="notranslate" translate="no">
                        @{row.handle}
                      </strong>
                      <div style={{ fontSize: 12, color: "var(--text-muted)" }}>
                        {row.display_name || row.handle}
                      </div>
                    </td>
                    <td className="notranslate" translate="no">
                      {formatCompactNumber(row.last_followers)}
                    </td>
                    <td className="notranslate" translate="no">
                      {formatCompactNumber(row.last_following)}
                    </td>
                    <td className="notranslate" translate="no">
                      {row.last_engagement_rate}%
                    </td>
                    <td className="notranslate" translate="no">
                      <span style={{ color: row.followers_delta >= 0 ? "var(--success)" : "var(--danger)" }}>
                        {row.followers_delta >= 0 ? "+" : ""}
                        {formatCompactNumber(row.followers_delta)} fol
                      </span>
                      {" / "}
                      <span>
                        {row.following_delta >= 0 ? "+" : ""}
                        {formatCompactNumber(row.following_delta)} ing
                      </span>
                    </td>
                    <td>
                      <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
                        <Link
                          href={localizePath(`/sample-report?handle=${encodeURIComponent(row.handle)}`, locale)}
                          className="btn btn-primary btn-sm"
                        >
                          <span>Full Report</span>
                        </Link>
                        <button
                          type="button"
                          className="btn btn-secondary btn-sm"
                          disabled={Boolean(scanningHandle)}
                          onClick={() => void runDeepScan(row.handle, true)}
                        >
                          <span>{scanningHandle === row.handle ? "Refreshing..." : "Refresh (-5)"}</span>
                        </button>
                        <button
                          type="button"
                          className="btn btn-outline btn-sm"
                          onClick={() => void removeHandle(row.handle)}
                        >
                          <span>Remove</span>
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Recent Credits Ledger */}
      {creditsLog.length > 0 && (
        <div className="card">
          <h3 style={{ margin: "0 0 12px" }}>Recent Credit Activity</h3>
          <div style={{ display: "grid", gap: 8, fontSize: 13.5 }}>
            {creditsLog.slice(0, 8).map((entry) => (
              <div
                key={entry.trans_no}
                style={{
                  display: "flex",
                  justifyContent: "space-between",
                  padding: "8px 12px",
                  borderRadius: 10,
                  background: "var(--surface)",
                }}
              >
                <span>{entry.trans_type.replace(/_/g, " ")}</span>
                <strong
                  className="notranslate"
                  translate="no"
                  style={{ color: entry.credits >= 0 ? "var(--success)" : "var(--text)" }}
                >
                  {entry.credits >= 0 ? `+${entry.credits}` : entry.credits} credits
                </strong>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

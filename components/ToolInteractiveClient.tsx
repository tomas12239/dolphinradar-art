"use client";

import React, { useMemo, useState } from "react";
import { HomeSearchWidget } from "./HomeSearchWidget";
import { DEFAULT_LOCALE, type Locale } from "@/i18n/config";
import type { Messages } from "@/i18n";

const HASHTAG_PRESETS: Record<string, string[]> = {
  travel: [
    "#slowtravel", "#boutiquehotels", "#travelphotography", "#visualdiary", "#hiddengems",
    "#coastalvibes", "#wanderlustnotes", "#architecturaltravel", "#filmtravel", "#weekendescape",
    "#travelcreators", "#citywalkguide", "#minimaltravel", "#tripinspiration", "#exploremore",
  ],
  fitness: [
    "#strengthroutine", "#dailyconditioning", "#mobilitywork", "#hybridtraining", "#gymprogress",
    "#homeworkoutideas", "#fitnesscoach", "#runningcommunity", "#activelifestyle", "#recoveryday",
    "#workouttips", "#trainconsistent", "#fitcreators", "#healthyhabits", "#functionaltraining",
  ],
  coffee: [
    "#specialtycoffee", "#pourovercoffee", "#espressoshots", "#homebarista", "#cafeculture",
    "#coffeeroasters", "#morningbrew", "#latteartgram", "#thirdwavecoffee", "#coffeecommunity",
    "#baristalife", "#filtercoffee", "#coffeetime", "#minimalcafe", "#brewguide",
  ],
  fashion: [
    "#minimalwardrobe", "#capsuleoutfit", "#streetstyleedit", "#everydaystyle", "#neutraltones",
    "#outfitinspo", "#tailoredlook", "#modernclassic", "#stylejournal", "#fashioncreators",
    "#seasonalstyle", "#effortlesschic", "#wardrobestaples", "#lookbookdaily", "#menswearstyle",
  ],
};

export function ToolInteractiveClient({
  mode,
  locale = DEFAULT_LOCALE,
  tools,
  searchWidget,
}: {
  mode: "lookup" | "hashtags" | "calculator" | "shadowban";
  locale?: Locale;
  tools: Messages["tools"];
  searchWidget: Messages["searchWidget"];
}) {
  const [followers, setFollowers] = useState("25000");
  const [avgLikes, setAvgLikes] = useState("920");
  const [avgComments, setAvgComments] = useState("48");

  const [topic, setTopic] = useState("travel");
  const [copied, setCopied] = useState(false);

  const [sbHandle, setSbHandle] = useState("");
  const [sbTags, setSbTags] = useState("#slowtravel #boutiquehotels #follow4follow");
  const [sbChecked, setSbChecked] = useState(false);

  const calcResult = useMemo(() => {
    const f = Math.max(1, Number(followers) || 0);
    const l = Math.max(0, Number(avgLikes) || 0);
    const c = Math.max(0, Number(avgComments) || 0);
    const rate = ((l + c) / f) * 100;
    let tier = tools.calculator.tierAverage;
    if (rate >= 5) tier = tools.calculator.tierExcellent;
    else if (rate >= 3) tier = tools.calculator.tierStrong;
    else if (rate < 1.2) tier = tools.calculator.tierBelow;
    return { rate: rate.toFixed(2), tier, estReach: Math.round((l + c) * 6.5).toLocaleString() };
  }, [followers, avgLikes, avgComments, tools.calculator]);

  const generatedTags = useMemo(() => {
    const key = topic.trim().toLowerCase();
    if (HASHTAG_PRESETS[key]) return HASHTAG_PRESETS[key];
    const clean = key.replace(/[^a-z0-9]+/g, "") || "instagram";
    return [
      `#${clean}`, `#${clean}tips`, `#${clean}daily`, `#${clean}community`, `#${clean}inspo`,
      `#${clean}creator`, `#${clean}guide`, `#${clean}ideas`, `#${clean}trends`, `#${clean}life`,
      `#explore${clean}`, `#modern${clean}`, `#${clean}edit`, `#${clean}notes`, `#${clean}hub`,
    ];
  }, [topic]);

  const sbFindings = useMemo(() => {
    const risky = ["follow4follow", "like4like", "f4f", "l4l", "instafollow", "tagsforlikes", "dmforpromo"];
    const found = risky.filter((r) => sbTags.toLowerCase().includes(r));
    const tagCount = (sbTags.match(/#[a-z0-9_]+/gi) || []).length;
    return { found, tagCount };
  }, [sbTags]);

  if (mode === "lookup") {
    return <HomeSearchWidget locale={locale} t={searchWidget} />;
  }

  if (mode === "calculator") {
    return (
      <div className="result-card" style={{ marginTop: 0 }}>
        <div className="grid-3">
          <div>
            <label htmlFor="calc-followers" className="kpi-label" style={{ display: "block", marginBottom: 6 }}>
              {tools.calculator.followersLabel}
            </label>
            <input
              id="calc-followers"
              type="number"
              min="1"
              value={followers}
              onChange={(e) => setFollowers(e.target.value)}
              className="search-input"
              style={{ width: "100%", border: "1px solid var(--border-strong)", borderRadius: 12, padding: "10px 12px" }}
            />
          </div>
          <div>
            <label htmlFor="calc-likes" className="kpi-label" style={{ display: "block", marginBottom: 6 }}>
              {tools.calculator.likesLabel}
            </label>
            <input
              id="calc-likes"
              type="number"
              min="0"
              value={avgLikes}
              onChange={(e) => setAvgLikes(e.target.value)}
              className="search-input"
              style={{ width: "100%", border: "1px solid var(--border-strong)", borderRadius: 12, padding: "10px 12px" }}
            />
          </div>
          <div>
            <label htmlFor="calc-comments" className="kpi-label" style={{ display: "block", marginBottom: 6 }}>
              {tools.calculator.commentsLabel}
            </label>
            <input
              id="calc-comments"
              type="number"
              min="0"
              value={avgComments}
              onChange={(e) => setAvgComments(e.target.value)}
              className="search-input"
              style={{ width: "100%", border: "1px solid var(--border-strong)", borderRadius: 12, padding: "10px 12px" }}
            />
          </div>
        </div>

        <div className="grid-3" style={{ marginTop: 20 }}>
          <div className="kpi-box">
            <div className="kpi-label">{tools.calculator.rateLabel}</div>
            <div className="kpi-value" style={{ color: "var(--primary)" }}>{calcResult.rate}%</div>
          </div>
          <div className="kpi-box">
            <div className="kpi-label">{tools.calculator.tierLabel}</div>
            <div className="kpi-value" style={{ fontSize: 18 }}>{calcResult.tier}</div>
          </div>
          <div className="kpi-box">
            <div className="kpi-label">{tools.calculator.reachLabel}</div>
            <div className="kpi-value">{calcResult.estReach}</div>
          </div>
        </div>
      </div>
    );
  }

  if (mode === "hashtags") {
    return (
      <div className="result-card" style={{ marginTop: 0 }}>
        <div style={{ display: "flex", gap: 10, flexWrap: "wrap", marginBottom: 16 }}>
          <input
            type="text"
            value={topic}
            onChange={(e) => setTopic(e.target.value)}
            placeholder={tools.hashtags.placeholder}
            aria-label={tools.hashtags.inputAria}
            style={{
              flex: 1,
              minWidth: 220,
              border: "1px solid var(--border-strong)",
              borderRadius: 12,
              padding: "10px 14px",
            }}
          />
          <button
            type="button"
            className="btn btn-primary btn-sm"
            onClick={() => {
              navigator.clipboard?.writeText(generatedTags.join(" "));
              setCopied(true);
              setTimeout(() => setCopied(false), 2500);
            }}
          >
            {copied ? tools.hashtags.copyDone : tools.hashtags.copyIdle}
          </button>
        </div>

        <div className="quick-chips" style={{ justifyContent: "flex-start", marginTop: 0, marginBottom: 16 }}>
          <span>{tools.hashtags.presetsLabel}</span>
          {Object.keys(HASHTAG_PRESETS).map((preset) => (
            <button key={preset} type="button" className="chip-btn" onClick={() => setTopic(preset)}>
              {preset}
            </button>
          ))}
        </div>

        <div className="tag-cloud" dir="ltr">
          {generatedTags.map((tag) => (
            <span key={tag} className="cloud-pill" style={{ fontSize: 14 }}>
              {tag}
            </span>
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="result-card" style={{ marginTop: 0 }}>
      <div style={{ display: "grid", gap: 12 }}>
        <div>
          <label htmlFor="sb-handle" className="kpi-label" style={{ display: "block", marginBottom: 6 }}>
            {tools.shadowban.handleLabel}
          </label>
          <input
            id="sb-handle"
            type="text"
            placeholder={tools.shadowban.handlePlaceholder}
            value={sbHandle}
            onChange={(e) => setSbHandle(e.target.value)}
            style={{ width: "100%", border: "1px solid var(--border-strong)", borderRadius: 12, padding: "10px 12px" }}
          />
        </div>
        <div>
          <label htmlFor="sb-tags" className="kpi-label" style={{ display: "block", marginBottom: 6 }}>
            {tools.shadowban.tagsLabel}
          </label>
          <textarea
            id="sb-tags"
            rows={3}
            value={sbTags}
            onChange={(e) => setSbTags(e.target.value)}
            style={{ width: "100%", border: "1px solid var(--border-strong)", borderRadius: 12, padding: "10px 12px" }}
          />
        </div>
        <div>
          <button type="button" className="btn btn-primary" onClick={() => setSbChecked(true)}>
            {tools.shadowban.runBtn}
          </button>
        </div>

        {sbChecked && (
          <div className="kpi-box" style={{ marginTop: 8 }}>
            <div className="kpi-label">
              {tools.shadowban.resultTitle} {sbHandle ? `${tools.shadowban.resultForPrefix} ${sbHandle}` : ""}
            </div>
            <p style={{ margin: "8px 0 6px", fontSize: 15, fontWeight: 700 }}>
              {sbFindings.found.length > 0
                ? `${tools.shadowban.flaggedPrefix} ${sbFindings.found.length} ${tools.shadowban.flaggedMiddle} ${sbFindings.found.map((x) => `#${x}`).join(", ")}`
                : tools.shadowban.cleanMsg}
            </p>
            <p style={{ margin: 0, fontSize: 14, color: "var(--text-secondary)" }}>
              {tools.shadowban.summaryTemplate.replace("{count}", String(sbFindings.tagCount))}
            </p>
          </div>
        )}
      </div>
    </div>
  );
}

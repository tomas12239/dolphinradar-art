import type { Metadata } from "next";
import { WorkspaceClient } from "@/components/WorkspaceClient";

export const metadata: Metadata = {
  title: "Tracking Workspace",
  description: "Manage your tracked public Instagram accounts, live deep scans, and credit balance on DolphinRadar.",
  robots: { index: false, follow: false },
};

export default function EnWorkspacePage() {
  return (
    <section className="section">
      <div className="container">
        <div className="section-head">
          <span className="section-kicker">DOLPHINRADAR WORKSPACE</span>
          <h1 style={{ margin: "0 0 12px", fontSize: "clamp(26px, 4vw, 38px)", fontWeight: 800 }}>
            Instagram Tracking Workspace
          </h1>
          <p>
            Track public Instagram profiles over time, run live deep scans with your credits, and unlock full activity
            reports.
          </p>
        </div>
        <WorkspaceClient locale="en" />
      </div>
    </section>
  );
}

import Link from "next/link";

export default function NotFound() {
  return (
    <section className="section">
      <div className="container" style={{ textAlign: "center", maxWidth: 600 }}>
        <span className="badge">404 Not Found</span>
        <h1 style={{ fontSize: 38, margin: "8px 0 12px" }}>Page Not Found</h1>
        <p style={{ color: "var(--text-secondary)", marginBottom: 24 }}>
          The page you requested does not exist or may have moved. You can return to the homepage
          or open our interactive sample report.
        </p>
        <div style={{ display: "flex", gap: 12, justifyContent: "center", flexWrap: "wrap" }}>
          <Link href="/" className="btn btn-primary">
            Back to Home
          </Link>
          <Link href="/sample-report" className="btn btn-outline">
            Open Sample Report
          </Link>
        </div>
      </div>
    </section>
  );
}

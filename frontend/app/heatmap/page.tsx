"use client";
import { useEffect, useState } from "react";
import dynamic from "next/dynamic";

// Leaflet SSR issue fix — dynamic import
const MapComponent = dynamic(() => import("@/components/ui/ThreatMap"), { 
  ssr: false,
  loading: () => (
    <div style={{ height: "500px", background: "var(--bg-raised)", borderRadius: "var(--radius)", display: "flex", alignItems: "center", justifyContent: "center" }}>
      <div style={{ textAlign: "center" }}>
        <div className="spinner" style={{ margin: "0 auto 12px" }} />
        <div style={{ fontSize: "13px", color: "var(--text-muted)", fontFamily: "var(--mono)" }}>Loading map...</div>
      </div>
    </div>
  )
});

const RECENT_REPORTS = [
  { city: "Mumbai", country: "India", type: "Job Scam", count: 847, risk: "CRITICAL" },
  { city: "Delhi", country: "India", type: "Phishing", count: 623, risk: "HIGH" },
  { city: "Lagos", country: "Nigeria", type: "Investment Fraud", count: 512, risk: "CRITICAL" },
  { city: "Dhaka", country: "Bangladesh", type: "Lottery Scam", count: 398, risk: "HIGH" },
  { city: "Manila", country: "Philippines", type: "Romance Scam", count: 334, risk: "HIGH" },
  { city: "Kolkata", country: "India", type: "Job Scam", count: 289, risk: "CRITICAL" },
  { city: "Karachi", country: "Pakistan", type: "Phishing", count: 201, risk: "HIGH" },
];

const RISK_COLOR: Record<string, string> = { CRITICAL: "#e5203a", HIGH: "#f59e0b", LOW: "#22c55e" };
const RISK_BG: Record<string, string>    = { CRITICAL: "rgba(229,32,58,0.12)", HIGH: "rgba(245,158,11,0.12)", LOW: "rgba(34,197,94,0.1)" };

export default function HeatmapPage() {
  const [total, setTotal] = useState(15847);

  useEffect(() => {
    const t = setInterval(() => setTotal(c => c + Math.floor(Math.random() * 5 + 1)), 3000);
    return () => clearInterval(t);
  }, []);

  return (
    <div style={{ minHeight: "100vh", padding: "40px 24px" }}>
      <div style={{ maxWidth: "1100px", margin: "0 auto" }}>

        {/* Header */}
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: "32px", flexWrap: "wrap", gap: "16px" }}>
          <div>
            <div className="label" style={{ marginBottom: "8px" }}>Global Intelligence</div>
            <h1 style={{ fontSize: "36px", fontWeight: 700, letterSpacing: "-0.02em", marginBottom: "8px" }}>Threat Heatmap</h1>
            <p style={{ color: "var(--text-sub)", fontSize: "15px" }}>Real-time scam reports from around the world. Anonymized and aggregated.</p>
          </div>
          <div style={{ display: "flex", alignItems: "center", gap: "8px", padding: "8px 16px", background: "rgba(229,32,58,0.1)", border: "1px solid var(--red-border)", borderRadius: "999px" }}>
            <span style={{ width: "7px", height: "7px", borderRadius: "50%", background: "var(--red)", display: "inline-block", animation: "pulse 1.5s infinite" }} />
            <span style={{ color: "var(--red)", fontWeight: 600, fontFamily: "var(--mono)", fontSize: "12px" }}>
              {total.toLocaleString()} reports tracked
            </span>
          </div>
        </div>

        {/* Map */}
        <div className="card" style={{ padding: "0", marginBottom: "20px", overflow: "hidden" }}>
          <MapComponent />
        </div>

        {/* Legend + Top cities */}
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "16px" }}>
          {/* Legend */}
          <div className="card" style={{ padding: "24px" }}>
            <div className="label" style={{ marginBottom: "16px" }}>Map legend</div>
            <div style={{ display: "flex", flexDirection: "column", gap: "10px" }}>
              {[
                { color: "#e5203a", size: "16px", label: "Critical threat zone — 500+ reports" },
                { color: "#f59e0b", size: "12px", label: "High activity — 100–500 reports" },
                { color: "#22c55e", size: "8px",  label: "Low activity — under 100 reports" },
              ].map(l => (
                <div key={l.label} style={{ display: "flex", alignItems: "center", gap: "12px" }}>
                  <div style={{ width: l.size, height: l.size, borderRadius: "50%", background: l.color, flexShrink: 0, boxShadow: `0 0 8px ${l.color}` }} />
                  <span style={{ fontSize: "13px", color: "var(--text-sub)" }}>{l.label}</span>
                </div>
              ))}
            </div>
            <div style={{ marginTop: "20px", padding: "12px 14px", background: "var(--bg-raised)", borderRadius: "var(--radius)" }}>
              <div style={{ fontSize: "12px", color: "var(--text-muted)", fontFamily: "var(--mono)", marginBottom: "4px" }}>DATA SOURCE</div>
              <div style={{ fontSize: "13px", color: "var(--text-sub)" }}>Anonymized community reports. No personal data stored. Location derived from IP region only.</div>
            </div>
          </div>

          {/* Top hotspots */}
          <div className="card" style={{ padding: "24px" }}>
            <div className="label" style={{ marginBottom: "16px" }}>Top hotspots this week</div>
            <div style={{ display: "flex", flexDirection: "column", gap: "8px" }}>
              {RECENT_REPORTS.map((r, i) => (
                <div key={i} style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: "10px 12px", background: "var(--bg-raised)", borderRadius: "var(--radius)", border: "1px solid var(--border)" }}>
                  <div style={{ display: "flex", gap: "10px", alignItems: "center" }}>
                    <span style={{ fontFamily: "var(--mono)", fontSize: "10px", color: "var(--text-muted)", minWidth: "18px" }}>#{i + 1}</span>
                    <div>
                      <div style={{ fontSize: "13px", fontWeight: 600 }}>{r.city}, {r.country}</div>
                      <div style={{ fontSize: "11px", color: "var(--text-muted)", fontFamily: "var(--mono)", marginTop: "1px" }}>{r.type} · {r.count} reports</div>
                    </div>
                  </div>
                  <span style={{ fontFamily: "var(--mono)", fontSize: "10px", fontWeight: 700, padding: "3px 10px", borderRadius: "999px", background: RISK_BG[r.risk], color: RISK_COLOR[r.risk] }}>
                    {r.risk}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
      <style>{`@keyframes pulse{0%,100%{opacity:1;}50%{opacity:0.4;}}`}</style>
    </div>
  );
}
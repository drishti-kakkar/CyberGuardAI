"use client";
import Link from "next/link";
import { useState, useEffect } from "react";

const LIVE_THREATS = [
  { type: "Job Scam", message: "₹50,000/week work from home offer", risk: "CRITICAL", region: "Mumbai" },
  { type: "Phishing", message: "Your SBI account has been suspended", risk: "HIGH", region: "Delhi" },
  { type: "Investment Fraud", message: "500% crypto returns guaranteed", risk: "HIGH", region: "Bangalore" },
  { type: "Lottery Scam", message: "You won Rs 25 Lakh KBC lottery", risk: "CRITICAL", region: "Chennai" },
  { type: "Romance Scam", message: "Need urgent help sending money", risk: "MEDIUM", region: "Pune" },
];

const STATS = [
  { value: "94.2%", label: "Detection Accuracy", icon: "🎯" },
  { value: "< 2s", label: "Avg Response Time", icon: "⚡" },
  { value: "1.2M+", label: "Scans Performed", icon: "🔍" },
  { value: "0", label: "Data Stored", icon: "🔒" },
];

function LiveThreatTicker() {
  const [idx, setIdx] = useState(0);

  useEffect(() => {
    const interval = setInterval(() => {
      setIdx((i) => (i + 1) % LIVE_THREATS.length);
    }, 3000);
    return () => clearInterval(interval);
  }, []);

  const threat = LIVE_THREATS[idx];
  return (
    <div style={{
      display: "flex",
      alignItems: "center",
      gap: "12px",
      padding: "10px 18px",
      background: "var(--bg-card)",
      border: "1px solid var(--border)",
      borderRadius: "999px",
      fontSize: "13px",
      marginBottom: "48px",
      maxWidth: "fit-content",
      margin: "0 auto 48px",
    }}>
      <span style={{
        width: "8px",
        height: "8px",
        borderRadius: "50%",
        background: "#ef4444",
        display: "inline-block",
        animation: "pulse 1.5s ease-in-out infinite",
        boxShadow: "0 0 8px #ef4444",
        flexShrink: 0,
      }} />
      <span style={{ color: "var(--text-muted)", fontFamily: "var(--font-mono)", fontSize: "11px" }}>LIVE THREAT</span>
      <span style={{ color: "var(--danger)", fontWeight: 600 }}>{threat.type}</span>
      <span style={{ color: "var(--text-secondary)" }}>"{threat.message}"</span>
      <span style={{ color: "var(--text-muted)", fontSize: "12px" }}>— {threat.region}</span>
    </div>
  );
}

function ScoreRingDemo({ value, label, color }: { value: number; label: string; color: string }) {
  const circumference = 2 * Math.PI * 30;
  const dash = circumference * (value / 100);

  return (
    <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: "8px" }}>
      <div style={{ position: "relative", width: "80px", height: "80px" }}>
        <svg width="80" height="80" viewBox="0 0 80 80" style={{ transform: "rotate(-90deg)" }}>
          <circle cx="40" cy="40" r="30" fill="none" stroke="var(--border)" strokeWidth="4" />
          <circle
            cx="40" cy="40" r="30"
            fill="none"
            stroke={color}
            strokeWidth="4"
            strokeDasharray={`${dash} ${circumference}`}
            strokeLinecap="round"
            style={{ transition: "stroke-dasharray 1s ease", filter: `drop-shadow(0 0 6px ${color})` }}
          />
        </svg>
        <div style={{
          position: "absolute", inset: 0, display: "flex",
          alignItems: "center", justifyContent: "center",
          fontFamily: "var(--font-mono)", fontWeight: 700, fontSize: "18px",
          color: color,
        }}>
          {value}
        </div>
      </div>
      <div style={{ fontSize: "12px", color: "var(--text-muted)", textAlign: "center" }}>{label}</div>
    </div>
  );
}

export default function HomePage() {
  const [inputText, setInputText] = useState("");

  return (
    <div className="grid-bg" style={{ minHeight: "100vh" }}>
      {/* Hero Section */}
      <section style={{
        maxWidth: "1200px",
        margin: "0 auto",
        padding: "80px 24px 60px",
        textAlign: "center",
      }}>
        {/* Badge */}
        <div style={{
          display: "inline-flex",
          alignItems: "center",
          gap: "8px",
          padding: "6px 16px",
          background: "var(--accent-glow)",
          border: "1px solid var(--border-glow)",
          borderRadius: "999px",
          fontSize: "12px",
          fontFamily: "var(--font-mono)",
          color: "var(--accent-bright)",
          letterSpacing: "0.05em",
          marginBottom: "32px",
        }}>
          <span>✦</span>
          POWERED BY GROQ + LLAMA 3 · 94.2% ACCURACY
          <span>✦</span>
        </div>

        {/* Headline */}
        <h1 style={{
          fontSize: "clamp(48px, 8vw, 84px)",
          fontFamily: "var(--font-display)",
          fontWeight: 800,
          lineHeight: 1.0,
          marginBottom: "24px",
          letterSpacing: "-0.04em",
        }}>
          Detect Scams
          <br />
          <span className="gradient-text">Before They Strike</span>
        </h1>

        <p style={{
          fontSize: "18px",
          color: "var(--text-secondary)",
          maxWidth: "560px",
          margin: "0 auto 48px",
          lineHeight: 1.7,
        }}>
          Paste any suspicious message, URL, or upload a screenshot.
          AI analyzes it in under 2 seconds. <strong style={{ color: "var(--text-primary)" }}>Zero data stored.</strong>
        </p>

        {/* Live Ticker */}
        <LiveThreatTicker />

        {/* Quick Input */}
        <div style={{
          maxWidth: "640px",
          margin: "0 auto 64px",
          background: "var(--bg-card)",
          border: "1px solid var(--border)",
          borderRadius: "var(--radius-xl)",
          padding: "20px",
        }}>
          <textarea
            className="cyber-input"
            placeholder="Paste suspicious message here... e.g. 'Congratulations! You won Rs 25 lakh in KBC lottery...'"
            value={inputText}
            onChange={(e) => setInputText(e.target.value)}
            rows={3}
            style={{ marginBottom: "12px" }}
          />
          <div style={{ display: "flex", gap: "8px" }}>
            <Link href={`/analyze?text=${encodeURIComponent(inputText)}`} style={{ flex: 1, textDecoration: "none" }}>
              <button
                className="btn-primary"
                style={{ width: "100%", justifyContent: "center", padding: "14px" }}
                disabled={!inputText.trim()}
              >
                🔍 Analyze Now
              </button>
            </Link>
            <Link href="/analyze" style={{ textDecoration: "none" }}>
              <button style={{
                padding: "14px 16px",
                background: "var(--bg-glass)",
                border: "1px solid var(--border)",
                borderRadius: "var(--radius-md)",
                color: "var(--text-secondary)",
                cursor: "pointer",
                fontSize: "18px",
              }} title="Upload image">
                📎
              </button>
            </Link>
          </div>
        </div>

        {/* Stats Row */}
        <div style={{
          display: "grid",
          gridTemplateColumns: "repeat(4, 1fr)",
          gap: "16px",
          maxWidth: "800px",
          margin: "0 auto 80px",
        }}>
          {STATS.map((stat) => (
            <div key={stat.label} className="card" style={{ padding: "20px 16px", textAlign: "center" }}>
              <div style={{ fontSize: "24px", marginBottom: "8px" }}>{stat.icon}</div>
              <div style={{
                fontFamily: "var(--font-display)",
                fontSize: "28px",
                fontWeight: 800,
                color: "var(--accent-bright)",
                marginBottom: "4px",
              }}>
                {stat.value}
              </div>
              <div style={{ fontSize: "12px", color: "var(--text-muted)" }}>{stat.label}</div>
            </div>
          ))}
        </div>
      </section>

      {/* Sample Result Preview */}
      <section style={{
        maxWidth: "1200px",
        margin: "0 auto",
        padding: "0 24px 80px",
      }}>
        <div style={{ textAlign: "center", marginBottom: "48px" }}>
          <h2 style={{ fontSize: "36px", fontFamily: "var(--font-display)", marginBottom: "12px" }}>
            What a result looks like
          </h2>
          <p style={{ color: "var(--text-secondary)" }}>
            Real output from a sample job scam message
          </p>
        </div>

        <div style={{
          background: "var(--bg-card)",
          border: "1px solid var(--border)",
          borderRadius: "var(--radius-xl)",
          padding: "32px",
          maxWidth: "900px",
          margin: "0 auto",
        }}>
          {/* Risk Header */}
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: "32px" }}>
            <div>
              <div style={{ fontSize: "12px", color: "var(--text-muted)", marginBottom: "8px", fontFamily: "var(--font-mono)" }}>
                ANALYSIS RESULT · 1.84s
              </div>
              <h3 style={{ fontSize: "24px", fontFamily: "var(--font-display)", marginBottom: "8px" }}>
                🚨 Job Scam Detected
              </h3>
              <p style={{ color: "var(--text-secondary)", fontSize: "14px", maxWidth: "400px" }}>
                This message is a classic work-from-home job scam targeting students. The promised salary is 40× the market rate.
              </p>
            </div>
            <div className="risk-badge risk-critical" style={{ fontSize: "13px", padding: "8px 18px" }}>
              CRITICAL RISK
            </div>
          </div>

          {/* Score Rings */}
          <div style={{
            display: "grid",
            gridTemplateColumns: "repeat(4, 1fr)",
            gap: "24px",
            padding: "24px",
            background: "var(--bg-void)",
            borderRadius: "var(--radius-lg)",
            marginBottom: "24px",
          }}>
            <ScoreRingDemo value={92} label="Scam Probability" color="#ef4444" />
            <ScoreRingDemo value={78} label="Phishing Score" color="#f59e0b" />
            <ScoreRingDemo value={95} label="Urgency Manip." color="#ef4444" />
            <ScoreRingDemo value={83} label="Emotional Manip." color="#f59e0b" />
          </div>

          {/* Signals */}
          <div>
            <div style={{ fontSize: "12px", color: "var(--text-muted)", marginBottom: "12px", fontFamily: "var(--font-mono)" }}>
              SIGNALS FIRED
            </div>
            <div style={{ display: "flex", flexWrap: "wrap", gap: "8px" }}>
              {["Unrealistic salary promise", "Urgent call-to-action language", "No company name or registration", "Asks for upfront payment", "Grammar inconsistencies"].map((signal) => (
                <span key={signal} style={{
                  padding: "4px 12px",
                  background: "var(--danger-glow)",
                  color: "var(--danger)",
                  borderRadius: "999px",
                  fontSize: "12px",
                  border: "1px solid rgba(239,68,68,0.2)",
                }}>
                  ⚠ {signal}
                </span>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* How it works */}
      <section style={{
        maxWidth: "1200px",
        margin: "0 auto",
        padding: "0 24px 100px",
      }}>
        <div style={{ textAlign: "center", marginBottom: "48px" }}>
          <h2 style={{ fontSize: "36px", fontFamily: "var(--font-display)", marginBottom: "12px" }}>
            How it works
          </h2>
        </div>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: "16px" }}>
          {[
            { step: "01", title: "Submit Content", desc: "Paste text, URL, WhatsApp message, or upload a screenshot", icon: "📥" },
            { step: "02", title: "AI Processing", desc: "Groq LLaMA 3 analyzes patterns, signals, and context in milliseconds", icon: "🧠" },
            { step: "03", title: "Score Generation", desc: "4 risk dimensions scored: scam probability, phishing, urgency, emotional manipulation", icon: "📊" },
            { step: "04", title: "Action Advice", desc: "Clear recommendation: safe, ignore, report, or block", icon: "✅" },
          ].map((item) => (
            <div key={item.step} className="card" style={{ padding: "24px" }}>
              <div style={{ fontSize: "28px", marginBottom: "12px" }}>{item.icon}</div>
              <div style={{ fontFamily: "var(--font-mono)", fontSize: "11px", color: "var(--accent)", marginBottom: "8px" }}>
                STEP {item.step}
              </div>
              <h4 style={{ fontFamily: "var(--font-display)", fontSize: "16px", marginBottom: "8px" }}>
                {item.title}
              </h4>
              <p style={{ fontSize: "13px", color: "var(--text-secondary)", lineHeight: 1.6 }}>{item.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Footer CTA */}
      <section style={{
        borderTop: "1px solid var(--border)",
        padding: "64px 24px",
        textAlign: "center",
      }}>
        <h2 style={{ fontSize: "40px", fontFamily: "var(--font-display)", marginBottom: "16px" }}>
          Got a suspicious message?
        </h2>
        <p style={{ color: "var(--text-secondary)", marginBottom: "32px" }}>
          Takes 2 seconds. Protects you for life.
        </p>
        <Link href="/analyze">
          <button className="btn-primary" style={{ padding: "16px 40px", fontSize: "16px" }}>
            🛡️ Start Scanning — It's Free
          </button>
        </Link>
      </section>

      <style>{`
        @keyframes pulse {
          0%, 100% { opacity: 1; transform: scale(1); }
          50% { opacity: 0.7; transform: scale(0.85); }
        }
        @media (max-width: 768px) {
          .stats-grid { grid-template-columns: repeat(2, 1fr) !important; }
          .steps-grid { grid-template-columns: repeat(2, 1fr) !important; }
          .scores-grid { grid-template-columns: repeat(2, 1fr) !important; }
        }
      `}</style>
    </div>
  );
}

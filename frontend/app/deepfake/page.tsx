"use client";
import { useState, useRef, useCallback } from "react";

const API = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000/api";

interface DeepfakeResult {
  is_deepfake: boolean;
  confidence: number;
  deepfake_probability: number;
  manipulation_type: string;
  signals: string[];
  verdict: string;
  plain_english: string;
  recommended_action: string;
  processing_time_ms: number;
}

const VERDICT_CONFIG: Record<string, { color: string; bg: string; label: string; emoji: string }> = {
  FAKE:             { color:"#e5203a", bg:"rgba(229,32,58,0.12)",  label:"Fake Detected",   emoji:"🚨" },
  SUSPICIOUS:       { color:"#f59e0b", bg:"rgba(245,158,11,0.12)", label:"Suspicious",       emoji:"⚠️" },
  LIKELY_AUTHENTIC: { color:"#22c55e", bg:"rgba(34,197,94,0.1)",   label:"Likely Authentic", emoji:"✅" },
  AUTHENTIC:        { color:"#22c55e", bg:"rgba(34,197,94,0.1)",   label:"Authentic",        emoji:"✅" },
};

const TYPE_LABELS: Record<string, string> = {
  ai_generated_face: "AI Generated Face",
  face_swap:         "Face Swap",
  photoshopped:      "Photoshopped",
  authentic:         "Authentic",
  unknown:           "Unknown",
};

export default function DeepfakePage() {
  const [file, setFile]       = useState<File | null>(null);
  const [preview, setPreview] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [result, setResult]   = useState<DeepfakeResult | null>(null);
  const [error, setError]     = useState<string | null>(null);
  const [drag, setDrag]       = useState(false);
  const fileRef = useRef<HTMLInputElement>(null);

  const onDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault(); setDrag(false);
    const f = e.dataTransfer.files[0];
    if (f?.type.startsWith("image/")) { setFile(f); setPreview(URL.createObjectURL(f)); }
  }, []);

  const analyze = async () => {
    if (!file) return;
    setLoading(true); setError(null); setResult(null);
    try {
      const fd = new FormData();
      fd.append("file", file);
      const res = await fetch(`${API}/deepfake/analyze`, { method: "POST", body: fd });
      if (!res.ok) { const e = await res.json(); throw new Error(e.detail || "Failed"); }
      const data: DeepfakeResult = await res.json();
      setResult(data);
    } catch (e: unknown) {
      setError(e instanceof Error ? e.message : "Something went wrong");
    } finally { setLoading(false); }
  };

  const verdict = result ? VERDICT_CONFIG[result.verdict] ?? VERDICT_CONFIG["SUSPICIOUS"] : null;

  return (
    <div style={{ minHeight:"100vh", padding:"40px 24px" }}>
      <div style={{ maxWidth:"720px", margin:"0 auto" }}>

        <div style={{ marginBottom:"32px" }}>
          <div className="label" style={{ marginBottom:"8px" }}>Deepfake Detection</div>
          <h1 style={{ fontSize:"36px", fontWeight:700, letterSpacing:"-0.02em", marginBottom:"8px" }}>
            Is this image real?

            {/* Beta warning — header ke neeche add karo */}
<div style={{
  display: "inline-flex", alignItems: "center", gap: "8px",
  padding: "8px 16px", marginBottom: "20px",
  background: "rgba(245,158,11,0.1)",
  border: "1px solid rgba(245,158,11,0.3)",
  borderRadius: "999px"
}}>
  <span style={{ fontSize: "14px" }}>⚠️</span>
  <span style={{
    fontFamily: "var(--mono)", fontSize: "11px",
    color: "#f59e0b", fontWeight: 600, letterSpacing: "0.05em"
  }}>
    BETA — Results are indicative. Always verify manually.
  </span>
</div>
          </h1>
          <p style={{ color:"var(--text-sub)", fontSize:"15px", lineHeight:1.7 }}>
            Upload any photo. AI detects deepfakes, AI-generated faces, and manipulations.{" "}
            <strong style={{ color:"var(--text)" }}>Nothing is stored.</strong>
          </p>
        </div>

        <div className="card" style={{ padding:"24px", marginBottom:"16px" }}>
          <div className="label" style={{ marginBottom:"10px" }}>Upload image to analyze</div>
          <div
            onDragOver={e => { e.preventDefault(); setDrag(true); }}
            onDragLeave={() => setDrag(false)}
            onDrop={onDrop}
            onClick={() => fileRef.current?.click()}
            style={{
              border:`2px dashed ${drag ? "var(--red)" : "var(--border)"}`,
              borderRadius:"var(--radius)", cursor:"pointer",
              background:drag ? "var(--red-dim)" : "var(--bg-raised)",
              transition:"all 0.2s", textAlign:"center",
              padding: preview ? "16px" : "52px",
            }}
          >
            {preview ? (
              <div>
                <img src={preview} alt="preview"
                  style={{ maxHeight:"240px", maxWidth:"100%", borderRadius:"8px", marginBottom:"10px", objectFit:"contain" }} />
                <div style={{ fontSize:"12px", color:"var(--text-sub)" }}>{file?.name} · click to change</div>
              </div>
            ) : (
              <>
                <div style={{ fontSize:"36px", marginBottom:"12px" }}>🎭</div>
                <div style={{ fontSize:"15px", color:"var(--text-sub)", marginBottom:"4px" }}>
                  Drop image here or click to browse
                </div>
                <div style={{ fontSize:"12px", color:"var(--text-muted)" }}>
                  JPG, PNG, WebP · max 10MB
                </div>
              </>
            )}
          </div>
          <input ref={fileRef} type="file" accept="image/*"
            onChange={e => { const f = e.target.files?.[0]; if (f) { setFile(f); setPreview(URL.createObjectURL(f)); } }}
            style={{ display:"none" }} />
          <div style={{ marginTop:"16px" }}>
            <button className="btn-primary" onClick={analyze} disabled={!file || loading} style={{ padding:"13px 28px" }}>
              {loading ? <><span className="spinner" />Analyzing...</> : "🔍 Detect Deepfake"}
            </button>
          </div>
        </div>

        {error && (
          <div style={{ background:"var(--red-dim)", border:"1px solid var(--red-border)", borderRadius:"var(--radius)", padding:"14px 18px", color:"#fca5a5", fontSize:"13px", marginBottom:"16px" }}>
            ⚠ {error}
          </div>
        )}

        {result && verdict && (
          <div className="reveal">
            <div className="card" style={{ padding:"28px", marginBottom:"12px", borderColor: verdict.color + "55" }}>
              <div style={{ display:"flex", justifyContent:"space-between", alignItems:"flex-start", marginBottom:"24px", flexWrap:"wrap", gap:"12px" }}>
                <div>
                  <div className="label" style={{ marginBottom:"8px" }}>Analysis complete · {result.processing_time_ms}ms</div>
                  <h2 style={{ fontSize:"28px", fontWeight:700, letterSpacing:"-0.02em", marginBottom:"10px" }}>
                    {verdict.emoji} {verdict.label}
                  </h2>
                  <p style={{ fontSize:"14px", color:"var(--text-sub)", maxWidth:"420px", lineHeight:1.7 }}>
                    {result.plain_english}
                  </p>
                </div>
                <div style={{ display:"flex", flexDirection:"column", gap:"10px", alignItems:"flex-end" }}>
                  <span style={{ fontFamily:"var(--mono)", fontSize:"11px", fontWeight:700, padding:"5px 14px", borderRadius:"999px", letterSpacing:"0.06em", background: verdict.bg, color: verdict.color, border:`1px solid ${verdict.color}44` }}>
                    {result.verdict}
                  </span>
                  <span style={{ fontFamily:"var(--mono)", fontSize:"12px", color:"var(--text-muted)" }}>
                    {TYPE_LABELS[result.manipulation_type] ?? result.manipulation_type}
                  </span>
                </div>
              </div>

              <div style={{ padding:"20px", background:"var(--bg)", borderRadius:"var(--radius)", marginBottom:"20px" }}>
                <div style={{ marginBottom:"14px" }}>
                  <div style={{ display:"flex", justifyContent:"space-between", marginBottom:"6px" }}>
                    <span style={{ fontSize:"13px", color:"var(--text-sub)" }}>Deepfake Probability</span>
                    <span style={{ fontFamily:"var(--mono)", fontSize:"13px", fontWeight:700, color: result.deepfake_probability >= 50 ? "#e5203a" : "#22c55e" }}>
                      {result.deepfake_probability}<span style={{ color:"var(--text-muted)", fontWeight:400 }}>/100</span>
                    </span>
                  </div>
                  <div className="score-bar-track">
                    <div className="score-bar-fill" style={{ width:`${result.deepfake_probability}%`, background: result.deepfake_probability >= 50 ? "#e5203a" : "#22c55e" }} />
                  </div>
                </div>
                <div>
                  <div style={{ display:"flex", justifyContent:"space-between", marginBottom:"6px" }}>
                    <span style={{ fontSize:"13px", color:"var(--text-sub)" }}>AI Confidence</span>
                    <span style={{ fontFamily:"var(--mono)", fontSize:"13px", fontWeight:700, color:"var(--red)" }}>
                      {result.confidence}<span style={{ color:"var(--text-muted)", fontWeight:400 }}>/100</span>
                    </span>
                  </div>
                  <div className="score-bar-track">
                    <div className="score-bar-fill" style={{ width:`${result.confidence}%`, background:"var(--red)" }} />
                  </div>
                </div>
              </div>

              <div style={{ padding:"14px 16px", borderRadius:"var(--radius)", background: verdict.bg, border:`1px solid ${verdict.color}33` }}>
                <span style={{ fontFamily:"var(--mono)", fontSize:"12px", fontWeight:700, color: verdict.color }}>
                  → {result.recommended_action === "DO_NOT_TRUST" ? "Do not trust this image"
                    : result.recommended_action === "VERIFY_INDEPENDENTLY" ? "Verify through another source"
                    : "Likely safe to trust"}
                </span>
              </div>
            </div>

            {result.signals?.length > 0 && (
              <div className="card" style={{ padding:"24px", marginBottom:"12px" }}>
                <div className="label" style={{ marginBottom:"14px" }}>Signals detected · {result.signals.length}</div>
                <div style={{ display:"flex", flexDirection:"column", gap:"8px" }}>
                  {result.signals.map((s, i) => (
                    <div key={i} style={{ display:"flex", gap:"10px", padding:"10px 14px", background:"var(--red-dim)", border:"1px solid var(--red-border)", borderRadius:"var(--radius)" }}>
                      <span style={{ color:"var(--red)", flexShrink:0, fontSize:"12px", marginTop:"2px" }}>▲</span>
                      <span style={{ fontSize:"13px", color:"#fca5a5" }}>{s}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}

            <button onClick={() => { setResult(null); setFile(null); setPreview(null); }} className="btn-ghost" style={{ marginTop:"8px" }}>
              ← Analyze another image
            </button>
          </div>
        )}

        {!result && !loading && (
          <div style={{ marginTop:"24px", padding:"20px", background:"var(--bg-card)", border:"1px solid var(--border)", borderRadius:"var(--radius)" }}>
            <div className="label" style={{ marginBottom:"12px" }}>What this detects</div>
            <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr", gap:"8px" }}>
              {[
                { e:"🤖", t:"AI Generated Faces", d:"Midjourney, DALL-E, StyleGAN" },
                { e:"🔄", t:"Face Swaps",         d:"DeepFaceLab, FaceApp style"   },
                { e:"✂️", t:"Photoshopped",        d:"Edited backgrounds, elements" },
                { e:"💔", t:"Romance Scam Photos", d:"Fake or stolen profile pics"  },
              ].map(item => (
                <div key={item.t} style={{ display:"flex", gap:"10px", padding:"12px", background:"var(--bg-raised)", borderRadius:"var(--radius)" }}>
                  <span style={{ fontSize:"20px" }}>{item.e}</span>
                  <div>
                    <div style={{ fontSize:"12px", fontWeight:600, marginBottom:"2px" }}>{item.t}</div>
                    <div style={{ fontSize:"11px", color:"var(--text-muted)" }}>{item.d}</div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
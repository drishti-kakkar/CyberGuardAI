"use client";
import { useState, useRef, useCallback, Suspense } from "react";
import { useSearchParams } from "next/navigation";

const API = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000/api";
type Risk = "LOW"|"MEDIUM"|"HIGH"|"CRITICAL";
interface Result {
  scam_probability:number; phishing_score:number;
  urgency_manipulation:number; emotional_manipulation:number;
  overall_risk:Risk; category:string; signals_fired:string[];
  plain_english_reason:string; recommended_action:string;
  confidence:number; url_analysis?:Record<string,unknown>; processing_time_ms:number;
}
const CAT:Record<string,string> = {
  job_scam:"Job Scam",phishing:"Phishing",lottery_scam:"Lottery Scam",
  investment_fraud:"Investment Fraud",romance_scam:"Romance Scam",
  tech_support_scam:"Tech Support Scam",safe:"Safe",suspicious:"Suspicious"
};
const ACTION:Record<string,{label:string;color:string}> = {
  SAFE_TO_PROCEED:{label:"Safe to proceed",color:"#22c55e"},
  IGNORE:{label:"Ignore",color:"#a1a1aa"},
  REPORT:{label:"Report this",color:"#f59e0b"},
  BLOCK:{label:"Block & delete",color:"#e5203a"},
};

function ScoreRow({label,value}:{label:string;value:number}) {
  const color = value>=75?"#e5203a":value>=50?"#f59e0b":"#22c55e";
  return (
    <div style={{marginBottom:"14px"}}>
      <div style={{display:"flex",justifyContent:"space-between",marginBottom:"6px"}}>
        <span style={{fontSize:"13px",color:"var(--text-sub)"}}>{label}</span>
        <span style={{fontFamily:"var(--mono)",fontSize:"13px",fontWeight:700,color}}>{value}<span style={{color:"var(--text-muted)",fontWeight:400}}>/100</span></span>
      </div>
      <div className="score-bar-track">
        <div className="score-bar-fill" style={{width:`${value}%`,background:color}}/>
      </div>
    </div>
  );
}

function AnalyzeInner() {
  const params = useSearchParams();
  const [mode, setMode] = useState<"text"|"url"|"image">("text");
  const [text, setText] = useState(params.get("q")||"");
  const [url, setUrl] = useState("");
  const [file, setFile] = useState<File|null>(null);
  const [preview, setPreview] = useState<string|null>(null);
  const [loading, setLoading] = useState(false);
  const [flash, setFlash] = useState<"threat"|"safe"|null>(null);
  const [result, setResult] = useState<Result|null>(null);
  const [error, setError] = useState<string|null>(null);
  const [drag, setDrag] = useState(false);
  const fileRef = useRef<HTMLInputElement>(null);

  const onDrop = useCallback((e:React.DragEvent)=>{
    e.preventDefault(); setDrag(false);
    const f = e.dataTransfer.files[0];
    if(f?.type.startsWith("image/")){setFile(f);setPreview(URL.createObjectURL(f));}
  },[]);

  const analyze = async()=>{
    setLoading(true); setError(null); setResult(null); setFlash(null);
    try {
      let res:Response;
      if(mode==="text") res = await fetch(`${API}/analyze/text`,{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({content:text,content_type:"text"})});
      else if(mode==="url") res = await fetch(`${API}/analyze/url`,{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({url})});
      else { if(!file) return; const fd=new FormData(); fd.append("file",file); res=await fetch(`${API}/analyze/image`,{method:"POST",body:fd}); }
      if(!res.ok){const e=await res.json();throw new Error(e.detail||"Failed");}
      const data:Result = await res.json();
      setFlash(data.overall_risk==="LOW"?"safe":"threat");
      setTimeout(()=>{ setFlash(null); setResult(data); },1500);
    } catch(e:unknown){
      setError(e instanceof Error?e.message:"Something went wrong. Is the backend running?");
    } finally { setLoading(false); }
  };

  const canGo=(mode==="text"&&text.trim().length>5)||(mode==="url"&&url.trim().length>5)||(mode==="image"&&!!file);

  return (
    <div style={{minHeight:"100vh",padding:"40px 24px"}}>
      {flash==="threat" && (
        <div className="threat-flash">
          <div className="threat-flash-text">⚠ THREAT DETECTED</div>
          <div className="threat-flash-sub">ANALYZING THREAT...</div>
        </div>
      )}
      {flash==="safe" && (
        <div className="safe-flash">
          <div className="threat-flash-text">✓ SAFE</div>
          <div className="threat-flash-sub">MESSAGE APPEARS SAFE</div>
        </div>
      )}

      <div style={{maxWidth:"720px",margin:"0 auto"}}>
        <div style={{marginBottom:"32px"}}>
          <div className="label" style={{marginBottom:"8px"}}>Detection Engine</div>
          <h1 style={{fontSize:"36px",fontWeight:700,letterSpacing:"-0.02em"}}>Analyze Content</h1>
          <p style={{color:"var(--text-sub)",marginTop:"8px",fontSize:"15px"}}>Paste a message, URL, or upload a screenshot. AI responds in under 2 seconds.</p>
        </div>

        <div style={{display:"flex",gap:"4px",background:"var(--bg-card)",border:"1px solid var(--border)",borderRadius:"var(--radius)",padding:"4px",width:"fit-content",marginBottom:"20px"}}>
          {(["text","url","image"] as const).map(m=>(
            <button key={m} onClick={()=>{setMode(m);setResult(null);setError(null);}}
              style={{padding:"7px 18px",borderRadius:"6px",border:"none",background:mode===m?"var(--red)":"transparent",color:mode===m?"#fff":"var(--text-sub)",fontFamily:"var(--sans)",fontWeight:600,fontSize:"13px",cursor:"pointer",transition:"all 0.2s"}}>
              {m==="text"?"💬 Text / SMS":m==="url"?"🔗 URL":"📷 Screenshot"}
            </button>
          ))}
        </div>

        <div className="card" style={{padding:"24px",marginBottom:"16px"}}>
          {mode==="text"&&<><div className="label" style={{marginBottom:"10px"}}>Paste message, email or SMS</div><textarea className="input" rows={6} placeholder={`Example: "Congratulations! You've been selected for Rs 50,000/week work from home..."`} value={text} onChange={e=>setText(e.target.value)} style={{marginBottom:"6px"}}/><div style={{fontSize:"12px",color:"var(--text-muted)",fontFamily:"var(--mono)"}}>{text.length}/10000 · URLs in text are auto-scanned</div></>}
          {mode==="url"&&<><div className="label" style={{marginBottom:"10px"}}>Paste the suspicious URL</div><input type="text" className="input" placeholder="https://paypal-secure-verify.xyz/login" value={url} onChange={e=>setUrl(e.target.value)}/></>}
          {mode==="image"&&<><div className="label" style={{marginBottom:"10px"}}>Upload screenshot</div>
            <div onDragOver={e=>{e.preventDefault();setDrag(true);}} onDragLeave={()=>setDrag(false)} onDrop={onDrop} onClick={()=>fileRef.current?.click()}
              style={{border:`2px dashed ${drag?"var(--red)":"var(--border)"}`,borderRadius:"var(--radius)",padding:preview?"16px":"48px",textAlign:"center",cursor:"pointer",background:drag?"var(--red-dim)":"var(--bg-raised)",transition:"all 0.2s"}}>
              {preview?<><img src={preview} alt="preview" style={{maxHeight:"180px",borderRadius:"6px",marginBottom:"8px"}}/><div style={{fontSize:"12px",color:"var(--text-sub)"}}>{file?.name} · click to change</div></>:<><div style={{fontSize:"32px",marginBottom:"10px"}}>📸</div><div style={{fontSize:"14px",color:"var(--text-sub)",marginBottom:"4px"}}>Drop image here or click to browse</div><div style={{fontSize:"12px",color:"var(--text-muted)"}}>JPG, PNG, WebP · max 10MB</div></>}
            </div>
            <input ref={fileRef} type="file" accept="image/*" onChange={e=>{const f=e.target.files?.[0];if(f){setFile(f);setPreview(URL.createObjectURL(f));}}} style={{display:"none"}}/></>}

          <div style={{marginTop:"16px",display:"flex",alignItems:"center",gap:"12px"}}>
            <button className="btn-primary" onClick={analyze} disabled={!canGo||loading}>
              {loading?<><span className="spinner"/>Analyzing...</>:"Analyze Now →"}
            </button>
          </div>
        </div>

        {error&&<div style={{background:"var(--red-dim)",border:"1px solid var(--red-border)",borderRadius:"var(--radius)",padding:"14px 18px",color:"#fca5a5",fontSize:"13px",marginBottom:"16px"}}>⚠ {error}</div>}

        {result&&(
          <div className="reveal">
            <div className="card" style={{padding:"28px",marginBottom:"12px",borderColor:["CRITICAL","HIGH"].includes(result.overall_risk)?"var(--red-border)":"var(--border)"}}>
              <div style={{display:"flex",justifyContent:"space-between",alignItems:"flex-start",marginBottom:"24px",flexWrap:"wrap",gap:"12px"}}>
                <div>
                  <div className="label" style={{marginBottom:"8px"}}>Analysis complete · {result.processing_time_ms}ms</div>
                  <h2 style={{fontSize:"24px",fontWeight:700,letterSpacing:"-0.02em",marginBottom:"10px"}}>{CAT[result.category]||result.category}</h2>
                  <p style={{fontSize:"14px",color:"var(--text-sub)",maxWidth:"420px",lineHeight:1.7}}>{result.plain_english_reason}</p>
                </div>
                <div style={{display:"flex",flexDirection:"column",gap:"10px",alignItems:"flex-end"}}>
                  <span className={`badge badge-${result.overall_risk.toLowerCase()}`}>{result.overall_risk} RISK</span>
                  {ACTION[result.recommended_action]&&<span style={{fontFamily:"var(--mono)",fontSize:"12px",fontWeight:600,color:ACTION[result.recommended_action].color}}>→ {ACTION[result.recommended_action].label}</span>}
                </div>
              </div>
              <div style={{padding:"20px",background:"var(--bg)",borderRadius:"var(--radius)",marginBottom:"20px"}}>
                <ScoreRow label="Scam Probability" value={result.scam_probability}/>
                <ScoreRow label="Phishing Score" value={result.phishing_score}/>
                <ScoreRow label="Urgency Manipulation" value={result.urgency_manipulation}/>
                <div style={{marginBottom:0}}><ScoreRow label="Emotional Manipulation" value={result.emotional_manipulation}/></div>
              </div>
              <div style={{display:"flex",alignItems:"center",gap:"12px"}}>
                <span className="label">AI Confidence</span>
                <div className="score-bar-track" style={{flex:1,maxWidth:"200px"}}><div className="score-bar-fill" style={{width:`${result.confidence}%`,background:"var(--red)"}}/></div>
                <span style={{fontFamily:"var(--mono)",fontSize:"12px",fontWeight:700,color:"var(--red)"}}>{result.confidence}%</span>
              </div>
            </div>

            {result.signals_fired?.length>0&&(
              <div className="card" style={{padding:"24px",marginBottom:"12px"}}>
                <div className="label" style={{marginBottom:"14px"}}>Red flags · {result.signals_fired.length}</div>
                <div style={{display:"flex",flexDirection:"column",gap:"8px"}}>
                  {result.signals_fired.map((s,i)=>(
                    <div key={i} style={{display:"flex",gap:"10px",padding:"10px 14px",background:"var(--red-dim)",border:"1px solid var(--red-border)",borderRadius:"var(--radius)"}}>
                      <span style={{color:"var(--red)",flexShrink:0,fontSize:"12px",marginTop:"2px"}}>▲</span>
                      <span style={{fontSize:"13px",color:"#fca5a5"}}>{s}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}

            <button onClick={()=>{setResult(null);setText("");setUrl("");setFile(null);setPreview(null);}} className="btn-ghost" style={{marginTop:"8px"}}>← Analyze another</button>
          </div>
        )}
      </div>
    </div>
  );
}

export default function AnalyzePage(){
  return <Suspense><AnalyzeInner/></Suspense>;
}
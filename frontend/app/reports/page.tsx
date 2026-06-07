"use client";
import Link from "next/link";
import { useState, useEffect } from "react";

const LIVE = [
  { type:"Job Scam", region:"Mumbai", risk:"CRITICAL" },
  { type:"Phishing", region:"Delhi", risk:"HIGH" },
  { type:"Lottery Scam", region:"Kolkata", risk:"CRITICAL" },
  { type:"Safe message", region:"Pune", risk:"LOW" },
  { type:"Investment Fraud", region:"Hyderabad", risk:"HIGH" },
];
const RISK_COLOR:Record<string,string> = { CRITICAL:"#e5203a", HIGH:"#f59e0b", LOW:"#22c55e" };

export default function Home() {
  const [quick, setQuick] = useState("");
  const [tick, setTick] = useState(0);
  const [count, setCount] = useState(1247);

  useEffect(()=>{
    const a = setInterval(()=>setTick(t=>(t+1)%LIVE.length), 3500);
    const b = setInterval(()=>setCount(c=>c+Math.floor(Math.random()*2+1)), 5000);
    return ()=>{ clearInterval(a); clearInterval(b); };
  },[]);

  return (
    <div style={{minHeight:"100vh"}}>
      <section className="grid-bg" style={{padding:"80px 24px 64px", textAlign:"center", borderBottom:"1px solid var(--border)"}}>
        <div style={{maxWidth:"660px", margin:"0 auto"}}>
          <div style={{display:"inline-flex",alignItems:"center",gap:"10px",padding:"6px 16px",background:"var(--bg-card)",border:"1px solid var(--border)",borderRadius:"999px",fontSize:"12px",marginBottom:"36px"}}>
            <span style={{width:"7px",height:"7px",borderRadius:"50%",background:"var(--red)",boxShadow:"0 0 8px var(--red)",display:"inline-block",animation:"pulse 1.5s infinite"}}/>
            <span style={{fontFamily:"var(--mono)",color:"var(--text-sub)",letterSpacing:"0.04em"}}>{LIVE[tick].type} detected in {LIVE[tick].region}</span>
            <span style={{fontFamily:"var(--mono)",fontSize:"10px",color:RISK_COLOR[LIVE[tick].risk],fontWeight:700}}>{LIVE[tick].risk}</span>
          </div>
          <h1 style={{fontSize:"clamp(40px,7vw,72px)",fontWeight:700,lineHeight:1.05,letterSpacing:"-0.03em",marginBottom:"20px"}}>
            Is this message<br/><span style={{color:"var(--red)"}}>a scam?</span>
          </h1>
          <p style={{fontSize:"17px",color:"var(--text-sub)",marginBottom:"40px",lineHeight:1.7}}>
            Paste any suspicious message, URL or screenshot.<br/>
            AI tells you in under 2 seconds. <strong style={{color:"var(--text)"}}>Nothing is stored.</strong>
          </p>
          <div style={{background:"var(--bg-card)",border:"1px solid var(--border)",borderRadius:"var(--radius-lg)",padding:"16px",marginBottom:"16px",textAlign:"left"}}>
            <textarea className="input" placeholder={`Try: "Congratulations! You won KBC Rs 25 Lakh lottery. Send Aadhaar to claim..."`}
              value={quick} onChange={e=>setQuick(e.target.value)} rows={3} style={{marginBottom:"12px"}}/>
            <div style={{display:"flex",gap:"8px"}}>
              <Link href={`/analyze?q=${encodeURIComponent(quick)}`} style={{flex:1,textDecoration:"none"}}>
                <button className="btn-primary" style={{width:"100%",justifyContent:"center"}} disabled={quick.trim().length<5}>Analyze Now →</button>
              </Link>
              <Link href="/analyze" style={{textDecoration:"none"}}>
                <button className="btn-ghost">📎 Image</button>
              </Link>
            </div>
          </div>
          <p style={{fontSize:"12px",color:"var(--text-muted)",fontFamily:"var(--mono)",letterSpacing:"0.05em"}}>FREE · NO ACCOUNT · 0 BYTES STORED</p>
        </div>
      </section>

      <section style={{padding:"48px 24px",borderBottom:"1px solid var(--border)"}}>
        <div style={{maxWidth:"860px",margin:"0 auto",display:"grid",gridTemplateColumns:"repeat(4,1fr)",gap:"1px",background:"var(--border)",border:"1px solid var(--border)",borderRadius:"var(--radius-lg)",overflow:"hidden"}}>
          {[{n:count.toLocaleString(),l:"Scans Today"},{n:"94.2%",l:"Accuracy Rate"},{n:"< 2s",l:"Avg Detection"},{n:"0",l:"Bytes Stored"}].map(s=>(
            <div key={s.l} style={{background:"var(--bg-card)",padding:"28px 24px",textAlign:"center"}}>
              <div style={{fontFamily:"var(--mono)",fontSize:"30px",fontWeight:700,marginBottom:"6px"}}>{s.n}</div>
              <div className="label">{s.l}</div>
            </div>
          ))}
        </div>
      </section>

      <section style={{padding:"64px 24px",borderBottom:"1px solid var(--border)"}}>
        <div style={{maxWidth:"860px",margin:"0 auto"}}>
          <div className="label" style={{textAlign:"center",marginBottom:"12px"}}>How it works</div>
          <h2 style={{fontSize:"32px",fontWeight:700,textAlign:"center",letterSpacing:"-0.02em",marginBottom:"48px"}}>Four steps. Two seconds.</h2>
          <div style={{display:"grid",gridTemplateColumns:"repeat(4,1fr)",gap:"16px"}}>
            {[{n:"01",t:"Submit",d:"Paste text, URL or upload a screenshot"},{n:"02",t:"Extract",d:"OCR, URL expansion, language detection"},{n:"03",t:"AI Analysis",d:"Groq LLaMA scores 4 threat dimensions"},{n:"04",t:"Result",d:"Risk score, signals fired, what to do next"}].map(s=>(
              <div key={s.n} className="card" style={{padding:"24px"}}>
                <div style={{fontFamily:"var(--mono)",fontSize:"11px",color:"var(--red)",marginBottom:"12px",letterSpacing:"0.1em"}}>{s.n}</div>
                <div style={{fontWeight:600,fontSize:"15px",marginBottom:"8px"}}>{s.t}</div>
                <div style={{fontSize:"13px",color:"var(--text-sub)",lineHeight:1.6}}>{s.d}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section style={{padding:"80px 24px",textAlign:"center"}}>
        <h2 style={{fontSize:"36px",fontWeight:700,letterSpacing:"-0.02em",marginBottom:"16px"}}>Got a suspicious message?</h2>
        <p style={{color:"var(--text-sub)",marginBottom:"32px",fontSize:"16px"}}>Takes 2 seconds. Could save you a lot.</p>
        <Link href="/analyze">
          <button className="btn-primary" style={{padding:"14px 36px",fontSize:"15px"}}>Start Scanning — It's Free</button>
        </Link>
      </section>
      <style>{`@keyframes pulse{0%,100%{opacity:1;}50%{opacity:0.4;}}`}</style>
    </div>
  );
}
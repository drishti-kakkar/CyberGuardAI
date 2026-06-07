"use client";
import { useState, useEffect } from "react";

const FEED = [
  {type:"Job Scam",region:"Mumbai",risk:"CRITICAL",ago:"3s"},
  {type:"Phishing",region:"Delhi",risk:"HIGH",ago:"18s"},
  {type:"Safe message",region:"Bangalore",risk:"LOW",ago:"34s"},
  {type:"Lottery Scam",region:"Kolkata",risk:"CRITICAL",ago:"1m"},
  {type:"Investment Fraud",region:"Hyderabad",risk:"HIGH",ago:"2m"},
  {type:"Safe message",region:"Chennai",risk:"LOW",ago:"3m"},
];
const RC:Record<string,string>={CRITICAL:"#e5203a",HIGH:"#f59e0b",LOW:"#22c55e"};
const RB:Record<string,string>={CRITICAL:"rgba(229,32,58,0.12)",HIGH:"rgba(245,158,11,0.12)",LOW:"rgba(34,197,94,0.1)"};
const CATS=[{label:"Job Scam",pct:38,color:"#e5203a"},{label:"Phishing",pct:31,color:"#f59e0b"},{label:"Investment Fraud",pct:17,color:"#818cf8"},{label:"Lottery Scam",pct:14,color:"#06b6d4"}];

export default function Dashboard() {
  const [count,setCount]=useState(1247);
  useEffect(()=>{ const t=setInterval(()=>setCount(c=>c+Math.floor(Math.random()*3+1)),4000); return()=>clearInterval(t); },[]);

  return (
    <div style={{minHeight:"100vh",padding:"40px 24px"}}>
      <div style={{maxWidth:"1060px",margin:"0 auto"}}>
        <div style={{display:"flex",justifyContent:"space-between",alignItems:"flex-start",marginBottom:"36px",flexWrap:"wrap",gap:"16px"}}>
          <div>
            <div className="label" style={{marginBottom:"8px"}}>Threat Intelligence</div>
            <h1 style={{fontSize:"36px",fontWeight:700,letterSpacing:"-0.02em"}}>Dashboard</h1>
          </div>
          <div style={{display:"flex",alignItems:"center",gap:"8px",padding:"8px 16px",background:"rgba(34,197,94,0.1)",border:"1px solid rgba(34,197,94,0.25)",borderRadius:"999px"}}>
            <span style={{width:"7px",height:"7px",borderRadius:"50%",background:"#22c55e",display:"inline-block",animation:"pulse 1.5s infinite"}}/>
            <span style={{color:"#22c55e",fontWeight:600,fontFamily:"var(--mono)",fontSize:"12px"}}>System Online</span>
          </div>
        </div>

        <div style={{display:"grid",gridTemplateColumns:"repeat(4,1fr)",gap:"12px",marginBottom:"20px"}}>
          {[{n:count.toLocaleString(),l:"Scans Today",c:"var(--text)"},{n:"89",l:"Scams Caught",c:"#e5203a"},{n:"94.2%",l:"AI Accuracy",c:"#22c55e"},{n:"1840ms",l:"Avg Analysis",c:"#f59e0b"}].map(s=>(
            <div key={s.l} className="card" style={{padding:"20px 24px"}}>
              <div className="label" style={{marginBottom:"10px"}}>{s.l}</div>
              <div style={{fontFamily:"var(--mono)",fontSize:"28px",fontWeight:700,color:s.c}}>{s.n}</div>
            </div>
          ))}
        </div>

        <div style={{display:"grid",gridTemplateColumns:"1fr 340px",gap:"16px"}}>
          <div className="card" style={{padding:"28px"}}>
            <div className="label" style={{marginBottom:"20px"}}>Top threat categories today</div>
            <div style={{display:"flex",flexDirection:"column",gap:"20px"}}>
              {CATS.map(c=>(
                <div key={c.label}>
                  <div style={{display:"flex",justifyContent:"space-between",marginBottom:"8px"}}>
                    <span style={{fontSize:"14px",fontWeight:500}}>{c.label}</span>
                    <span style={{fontFamily:"var(--mono)",fontSize:"13px",fontWeight:700,color:c.color}}>{c.pct}%</span>
                  </div>
                  <div className="score-bar-track"><div className="score-bar-fill" style={{width:`${c.pct}%`,background:c.color}}/></div>
                </div>
              ))}
            </div>
          </div>

          <div className="card" style={{padding:"24px"}}>
            <div style={{display:"flex",alignItems:"center",gap:"8px",marginBottom:"18px"}}>
              <span style={{width:"7px",height:"7px",borderRadius:"50%",background:"#e5203a",display:"inline-block",animation:"pulse 1.5s infinite"}}/>
              <div className="label">Live detection feed</div>
            </div>
            <div style={{display:"flex",flexDirection:"column",gap:"8px"}}>
              {FEED.map((f,i)=>(
                <div key={i} style={{display:"flex",justifyContent:"space-between",alignItems:"center",padding:"10px 12px",background:"var(--bg-raised)",borderRadius:"var(--radius)",border:"1px solid var(--border)",opacity:1-i*0.08}}>
                  <div>
                    <div style={{fontSize:"13px",fontWeight:600}}>{f.type}</div>
                    <div style={{fontSize:"11px",color:"var(--text-muted)",fontFamily:"var(--mono)",marginTop:"2px"}}>{f.region} · {f.ago}</div>
                  </div>
                  <span style={{fontFamily:"var(--mono)",fontSize:"10px",fontWeight:700,padding:"3px 10px",borderRadius:"999px",background:RB[f.risk],color:RC[f.risk],letterSpacing:"0.06em"}}>{f.risk}</span>
                </div>
              ))}
            </div>
          </div>
        </div>

        <div style={{marginTop:"20px",padding:"14px 20px",background:"var(--bg-card)",border:"1px solid var(--border)",borderRadius:"var(--radius)",display:"flex",alignItems:"center",gap:"14px"}}>
          <span style={{fontSize:"18px"}}>🔒</span>
          <div style={{fontSize:"13px",color:"var(--text-sub)"}}><strong style={{color:"var(--text)"}}>Privacy first.</strong> All stats are anonymized. No messages or personal data is ever stored.</div>
        </div>
      </div>
      <style>{`@keyframes pulse{0%,100%{opacity:1;}50%{opacity:0.4;}}`}</style>
    </div>
  );
}
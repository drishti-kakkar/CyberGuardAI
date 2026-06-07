"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";

const LINKS = [
  { href: "/",          label: "Home"      },
  { href: "/analyze",   label: "Analyze"   },
  { href: "/deepfake",  label: "Deepfake"  },
  { href: "/heatmap",   label: "Heatmap"   },
  { href: "/dashboard", label: "Dashboard" },
];

export default function Navbar() {
  const path = usePathname();
  return (
    <nav className="navbar">
      <div style={{maxWidth:"1060px",margin:"0 auto",width:"100%",display:"flex",alignItems:"center",justifyContent:"space-between"}}>
        <Link href="/" style={{textDecoration:"none",display:"flex",alignItems:"center",gap:"10px"}}>
          <div style={{width:"28px",height:"28px",background:"var(--red)",borderRadius:"6px",display:"flex",alignItems:"center",justifyContent:"center",fontSize:"14px"}}>🛡️</div>
          <span style={{fontFamily:"var(--mono)",fontWeight:700,fontSize:"15px",color:"var(--text)"}}>CyberGuard</span>
        </Link>
        <div style={{display:"flex",gap:"2px"}}>
          {LINKS.map(l=>(
            <Link key={l.href} href={l.href} style={{padding:"6px 14px",borderRadius:"6px",textDecoration:"none",fontSize:"13px",fontWeight:500,color:path===l.href?"var(--text)":"var(--text-sub)",background:path===l.href?"var(--bg-raised)":"transparent",transition:"all 0.15s"}}>
              {l.label}
            </Link>
          ))}
        </div>
        <Link href="/analyze" style={{textDecoration:"none"}}>
          <button className="btn-primary" style={{padding:"8px 18px",fontSize:"13px"}}>Scan Now</button>
        </Link>
      </div>
    </nav>
  );
}
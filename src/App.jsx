import { useState, useEffect } from "react";

// ── API Base ──────────────────────────────────────────────────────────────────
const API = "http://localhost:5000";

// ── Constants ─────────────────────────────────────────────────────────────────
const TYPE_COLOR   = { "Full-time":"#0d9488","Part-time":"#7c3aed","Contract":"#b45309","Internship":"#1d4ed8" };
const STATUS_COLOR = { open:"#0d9488", filled:"#94a3b8" };
const APP_COLOR    = { applied:"#1d4ed8", reviewing:"#7c3aed", interview:"#0d9488", rejected:"#dc2626", hired:"#059669" };
const APP_LABEL    = { applied:"Applied", reviewing:"Under Review", interview:"Interview Scheduled", rejected:"Not Selected", hired:"Hired 🎉" };
const EMPTY_JOB    = { title:"", description:"", requirements:"", location:"", type:"Full-time", salary:"", deadline:"", tags:"" };

const fmt = (d) => d ? new Date(d).toLocaleDateString("en-US", { month:"short", day:"numeric", year:"numeric" }) : "—";

// ── Style system ──────────────────────────────────────────────────────────────
const S = {
  page:      { minHeight:"100vh", background:"var(--color-background-tertiary)", fontFamily:"'Nunito',sans-serif", color:"var(--color-text-primary)" },
  nav:       { background:"var(--color-background-primary)", borderBottom:"0.5px solid var(--color-border-tertiary)", padding:"0 2rem", display:"flex", alignItems:"center", justifyContent:"space-between", height:"60px", position:"sticky", top:0, zIndex:100 },
  navBrand:  { fontSize:"20px", fontWeight:700, fontFamily:"'Syne',sans-serif", color:"#0d9488", cursor:"pointer", display:"flex", alignItems:"center", gap:"8px" },
  container: { maxWidth:"1100px", margin:"0 auto", padding:"2rem 1.5rem" },
  card:      { background:"var(--color-background-primary)", border:"0.5px solid var(--color-border-tertiary)", borderRadius:"12px", padding:"1.5rem", marginBottom:"1rem" },
  cardClick: { background:"var(--color-background-primary)", border:"0.5px solid var(--color-border-tertiary)", borderRadius:"12px", padding:"1.5rem", marginBottom:"1rem", cursor:"pointer" },
  h1:        { fontSize:"36px", fontWeight:800, fontFamily:"'Syne',sans-serif", margin:"0 0 0.5rem", lineHeight:1.2 },
  h2:        { fontSize:"24px", fontWeight:700, fontFamily:"'Syne',sans-serif", margin:"0 0 1rem" },
  h3:        { fontSize:"18px", fontWeight:700, fontFamily:"'Syne',sans-serif", margin:"0 0 0.5rem" },
  label:     { fontSize:"13px", color:"var(--color-text-secondary)", marginBottom:"4px", display:"block" },
  muted:     { color:"var(--color-text-secondary)", fontSize:"14px" },
  input:     { width:"100%", padding:"9px 12px", borderRadius:"8px", border:"0.5px solid var(--color-border-secondary)", background:"var(--color-background-secondary)", color:"var(--color-text-primary)", fontSize:"14px", fontFamily:"'Nunito',sans-serif", boxSizing:"border-box" },
  textarea:  { width:"100%", padding:"9px 12px", borderRadius:"8px", border:"0.5px solid var(--color-border-secondary)", background:"var(--color-background-secondary)", color:"var(--color-text-primary)", fontSize:"14px", fontFamily:"'Nunito',sans-serif", boxSizing:"border-box", resize:"vertical", minHeight:"120px" },
  select:    { width:"100%", padding:"9px 12px", borderRadius:"8px", border:"0.5px solid var(--color-border-secondary)", background:"var(--color-background-secondary)", color:"var(--color-text-primary)", fontSize:"14px", fontFamily:"'Nunito',sans-serif", boxSizing:"border-box" },
  fGroup:    { marginBottom:"1rem" },
  divider:   { borderTop:"0.5px solid var(--color-border-tertiary)", margin:"1.5rem 0" },
  stat:      { background:"var(--color-background-secondary)", borderRadius:"10px", padding:"1rem 1.25rem", textAlign:"center" },
  grid2:     { display:"grid", gridTemplateColumns:"1fr 1fr", gap:"1rem" },
  grid3:     { display:"grid", gridTemplateColumns:"repeat(auto-fit, minmax(300px, 1fr))", gap:"1rem" },
  btn: (v="primary") => {
    const m = { primary:{background:"#0d9488",color:"#fff",border:"none"}, secondary:{background:"transparent",color:"var(--color-text-primary)",border:"0.5px solid var(--color-border-secondary)"}, danger:{background:"#dc2626",color:"#fff",border:"none"}, ghost:{background:"transparent",color:"#0d9488",border:"0.5px solid #0d9488"} };
    return { ...m[v], padding:"9px 18px", borderRadius:"8px", cursor:"pointer", fontSize:"14px", fontFamily:"'Nunito',sans-serif", fontWeight:600, display:"inline-flex", alignItems:"center", gap:"6px" };
  },
  navBtn: (active) => ({ padding:"6px 14px", borderRadius:"8px", border:"0.5px solid var(--color-border-tertiary)", background:active?"#0d9488":"transparent", color:active?"#fff":"var(--color-text-primary)", cursor:"pointer", fontSize:"14px", fontFamily:"'Nunito',sans-serif", fontWeight:500 }),
  tag: (color="#0d9488") => ({ background:color+"18", color, border:`0.5px solid ${color}40`, borderRadius:"6px", padding:"2px 10px", fontSize:"12px", fontWeight:600, display:"inline-block" }),
  logoBox: (size=48) => ({ width:size, height:size, borderRadius:"10px", background:"linear-gradient(135deg,#0d9488,#0891b2)", display:"flex", alignItems:"center", justifyContent:"center", color:"#fff", fontWeight:800, fontSize:size/2.8+"px", fontFamily:"'Syne',sans-serif", flexShrink:0 }),
  avatarBox: (size=40) => ({ width:size, height:size, borderRadius:"10px", background:"linear-gradient(135deg,#7c3aed,#db2777)", display:"flex", alignItems:"center", justifyContent:"center", color:"#fff", fontWeight:800, fontSize:size/2.8+"px", fontFamily:"'Syne',sans-serif", flexShrink:0 }),
};

// ── Utility components ────────────────────────────────────────────────────────
function CompanyLogo({ text, size=48 }) {
  return <div style={S.logoBox(size)}>{(text||"?").toString().slice(0,2).toUpperCase()}</div>;
}
function UserAvatar({ name, size=40 }) {
  const initials = (name||"?").split(" ").map(w=>w[0]).join("").slice(0,2).toUpperCase();
  return <div style={S.avatarBox(size)}>{initials}</div>;
}
function Toast({ notification }) {
  if (!notification) return null;
  return (
    <div style={{ position:"fixed", top:"70px", right:"1.5rem", zIndex:999, background:notification.type==="error"?"#dc2626":"#0d9488", color:"#fff", padding:"12px 20px", borderRadius:"10px", fontWeight:600, fontSize:"14px", maxWidth:"360px", fontFamily:"'Nunito',sans-serif" }}>
      {notification.type!=="error"?"✓ ":"✕ "}{notification.msg}
    </div>
  );
}
function FG({ label, children }) {
  return <div style={S.fGroup}><label style={S.label}>{label}</label>{children}</div>;
}
function Spinner() {
  return <div style={{ textAlign:"center", padding:"3rem", color:"var(--color-text-secondary)" }}>Loading...</div>;
}

function JobCard({ job, onSelect }) {
  const posted  = new Date(job.postedAt || job.posted_at || job.id?.slice(1) || "2025-01-01");
  const today   = new Date();
  const daysAgo = Math.round((today - posted) / (1000 * 60 * 60 * 24));
  const dLabel  = daysAgo === 0 ? "Today" : daysAgo === 1 ? "1 day ago" : `${daysAgo}d ago`;
  // tags can be JSON string from DB or array
  const tags = Array.isArray(job.tags) ? job.tags : (typeof job.tags === "string" && job.tags.startsWith("[") ? JSON.parse(job.tags) : (job.tags ? job.tags.split(",").map(t=>t.trim()) : []));
  return (
    <div style={{ ...S.cardClick, opacity:job.status==="filled"?0.75:1, borderLeft:`3px solid ${STATUS_COLOR[job.status]||"#0d9488"}` }} onClick={onSelect}>
      <div style={{ display:"flex", gap:"12px", alignItems:"flex-start" }}>
        <CompanyLogo text={job.logo || job.company} size={44} />
        <div style={{ flex:1, minWidth:0 }}>
          <div style={{ display:"flex", alignItems:"flex-start", justifyContent:"space-between", gap:"8px" }}>
            <div>
              <div style={{ fontWeight:700, fontSize:"16px", fontFamily:"'Syne',sans-serif" }}>{job.title}</div>
              <div style={{ ...S.muted, marginTop:"2px" }}>{job.company} · {job.location}</div>
            </div>
            {job.status==="filled" && <span style={S.tag("#94a3b8")}>Filled</span>}
          </div>
          <div style={{ marginTop:"10px", display:"flex", flexWrap:"wrap", gap:"6px", alignItems:"center" }}>
            <span style={S.tag(TYPE_COLOR[job.type]||"#0d9488")}>{job.type}</span>
            {job.salary && <span style={S.tag("#1d4ed8")}>{job.salary}</span>}
            <span style={{ ...S.muted, marginLeft:"auto", fontSize:"12px" }}>{dLabel}</span>
          </div>
          {tags.length > 0 && (
            <div style={{ marginTop:"8px", display:"flex", flexWrap:"wrap", gap:"4px" }}>
              {tags.slice(0,4).map(t => <span key={t} style={{ ...S.tag("#475569"), fontSize:"11px" }}>{t}</span>)}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

// ── Page Components ───────────────────────────────────────────────────────────

function NavBar({ ctx }) {
  const { currentUser, view, go, logout, setAuthMode, setEditingJob, setJobF } = ctx;
  return (
    <nav style={S.nav}>
      <div style={S.navBrand} onClick={() => go("home")}><span style={{ fontSize:"22px" }}>◈</span> JobPortal</div>
      <div style={{ display:"flex", alignItems:"center", gap:"8px" }}>
        <button style={S.navBtn(view==="jobs")} onClick={() => go("jobs")}>Browse Jobs</button>
        {!currentUser ? (
          <>
            <button style={S.navBtn(view==="auth")} onClick={() => { setAuthMode("login"); go("auth"); }}>Sign In</button>
            <button style={{ ...S.navBtn(false), background:"#0d9488", color:"#fff", borderColor:"#0d9488" }} onClick={() => { setAuthMode("register"); go("auth"); }}>Get Started</button>
          </>
        ) : (
          <>
            {currentUser.role==="seeker" && <button style={S.navBtn(view==="seeker-dashboard")} onClick={() => go("seeker-dashboard")}>My Applications</button>}
            {currentUser.role==="employer" && (
              <>
                <button style={S.navBtn(view==="employer-dashboard")} onClick={() => go("employer-dashboard")}>Dashboard</button>
                <button style={S.navBtn(view==="post-job")} onClick={() => { setEditingJob(null); setJobF({ ...EMPTY_JOB }); go("post-job"); }}>Post a Job</button>
              </>
            )}
            <button style={S.navBtn(view==="profile")} onClick={() => go("profile")}>
              <UserAvatar name={currentUser.name} size={26} />
              <span style={{ maxWidth:120, overflow:"hidden", textOverflow:"ellipsis", whiteSpace:"nowrap" }}>{currentUser.name.split(" ")[0]}</span>
            </button>
            <button style={S.navBtn(false)} onClick={logout}>Sign Out</button>
          </>
        )}
      </div>
    </nav>
  );
}

function HomePage({ ctx }) {
  const { jobs, go, setAuthMode, setAuthRole } = ctx;
  const openJobs = jobs.filter(j => j.status==="open");
  const empCount = [...new Set(jobs.map(j => j.employerId || j.employer_id))].length;
  return (
    <div>
      <div style={{ background:"linear-gradient(135deg,#0f172a 0%,#134e4a 50%,#0f172a 100%)", color:"#fff", padding:"5rem 1.5rem 4rem", textAlign:"center" }}>
        <div style={{ maxWidth:700, margin:"0 auto" }}>
          <div style={{ display:"inline-block", background:"rgba(13,148,136,0.2)", border:"0.5px solid #0d9488", borderRadius:"100px", padding:"4px 16px", fontSize:"13px", color:"#5eead4", marginBottom:"1.5rem" }}>◈ Open Source Job Portal</div>
          <h1 style={{ ...S.h1, fontSize:"48px", color:"#fff", margin:"0 0 1rem" }}>Find Your Dream Job<br /><span style={{ color:"#2dd4bf" }}>or Perfect Candidate</span></h1>
          <p style={{ fontSize:"18px", color:"#94a3b8", marginBottom:"2.5rem", lineHeight:1.6 }}>The open-source platform connecting talented professionals with innovative companies.</p>
          <div style={{ display:"flex", gap:"12px", justifyContent:"center", flexWrap:"wrap" }}>
            <button style={{ ...S.btn("primary"), fontSize:"16px", padding:"12px 28px", borderRadius:"10px" }} onClick={() => go("jobs")}>Browse Jobs</button>
            <button style={{ ...S.btn("secondary"), fontSize:"16px", padding:"12px 28px", borderRadius:"10px", color:"#fff", borderColor:"rgba(255,255,255,0.3)" }} onClick={() => { setAuthMode("register"); setAuthRole("employer"); go("auth"); }}>Post a Job</button>
          </div>
        </div>
      </div>
      <div style={{ background:"var(--color-background-primary)", padding:"1.5rem", borderBottom:"0.5px solid var(--color-border-tertiary)" }}>
        <div style={{ maxWidth:700, margin:"0 auto", display:"flex", gap:"2rem", justifyContent:"center", flexWrap:"wrap" }}>
          {[["🏢",`${empCount}+ Companies`,"Actively hiring"],["💼",`${openJobs.length} Open Jobs`,"Apply today"],["🌍","Remote-Friendly","Work from anywhere"],["🔒","Secure & Open","Your data, your choice"]].map(([ic,t,s]) => (
            <div key={t} style={{ textAlign:"center", padding:"0.5rem" }}>
              <div style={{ fontSize:"24px", marginBottom:"4px" }}>{ic}</div>
              <div style={{ fontWeight:700, fontFamily:"'Syne',sans-serif" }}>{t}</div>
              <div style={{ ...S.muted, fontSize:"13px" }}>{s}</div>
            </div>
          ))}
        </div>
      </div>
      <div style={S.container}>
        <div style={{ display:"flex", alignItems:"center", justifyContent:"space-between", marginBottom:"1.5rem" }}>
          <h2 style={S.h2}>Featured Opportunities</h2>
          <button style={S.btn("ghost")} onClick={() => go("jobs")}>View All →</button>
        </div>
        <div style={S.grid3}>
          {openJobs.slice(0,6).map(j => <JobCard key={j.id} job={j} onSelect={() => go("job-detail", { job:j })} />)}
        </div>
        <div style={{ ...S.card, marginTop:"2rem", background:"linear-gradient(135deg,#f0fdfa,#e0f2fe)", border:"0.5px solid #5eead4" }}>
          <h2 style={{ ...S.h2, textAlign:"center", color:"#0f172a" }}>How It Works</h2>
          <div style={{ display:"flex", gap:"1.5rem", justifyContent:"center", flexWrap:"wrap", textAlign:"center" }}>
            {[["1","Create Account","Register as a job seeker or employer in under 2 minutes"],["2","Find or Post","Browse listings or post your open roles with full details"],["3","Connect","Apply directly or review applicants from your dashboard"]].map(([n,t,d]) => (
              <div key={n} style={{ flex:1, minWidth:200, padding:"1rem" }}>
                <div style={{ width:44, height:44, borderRadius:"50%", background:"#0d9488", color:"#fff", display:"flex", alignItems:"center", justifyContent:"center", fontWeight:800, fontSize:"18px", margin:"0 auto 12px", fontFamily:"'Syne',sans-serif" }}>{n}</div>
                <div style={{ fontWeight:700, marginBottom:"6px", color:"#0f172a", fontFamily:"'Syne',sans-serif" }}>{t}</div>
                <div style={{ color:"#64748b", fontSize:"14px" }}>{d}</div>
              </div>
            ))}
          </div>
        </div>
        <div style={{ ...S.card, marginTop:"2rem", background:"#0f172a", color:"#fff", textAlign:"center", padding:"2.5rem" }}>
          <h2 style={{ ...S.h2, color:"#fff", marginBottom:"0.5rem" }}>Ready to get started?</h2>
          <p style={{ color:"#94a3b8", marginBottom:"1.5rem" }}>Join thousands of professionals and companies already using JobPortal</p>
          <div style={{ display:"flex", gap:"12px", justifyContent:"center", flexWrap:"wrap" }}>
            <button style={{ ...S.btn("primary"), fontSize:"15px", padding:"10px 24px" }} onClick={() => { setAuthMode("register"); setAuthRole("seeker"); go("auth"); }}>I'm Looking for a Job</button>
            <button style={{ ...S.btn("secondary"), fontSize:"15px", padding:"10px 24px", color:"#fff", borderColor:"rgba(255,255,255,0.3)" }} onClick={() => { setAuthMode("register"); setAuthRole("employer"); go("auth"); }}>I'm Hiring</button>
          </div>
        </div>
      </div>
    </div>
  );
}

function AuthPage({ ctx }) {
  const { authMode, setAuthMode, authRole, setAuthRole, authF, setAuthF, handleLogin, handleRegister } = ctx;
  return (
    <div style={{ minHeight:"calc(100vh - 60px)", display:"flex", alignItems:"center", justifyContent:"center", padding:"2rem" }}>
      <div style={{ width:"100%", maxWidth:440 }}>
        <div style={{ textAlign:"center", marginBottom:"2rem" }}>
          <div style={{ ...S.navBrand, justifyContent:"center" }}><span>◈</span> JobPortal</div>
          <h2 style={{ ...S.h2, marginTop:"1rem" }}>{authMode==="login"?"Welcome back":"Create your account"}</h2>
          <p style={S.muted}>{authMode==="login"?"Sign in to continue":"Join thousands of professionals"}</p>
        </div>
        <div style={S.card}>
          {authMode==="register" && (
            <div style={{ display:"flex", gap:"8px", marginBottom:"1.5rem", background:"var(--color-background-secondary)", borderRadius:"10px", padding:"4px" }}>
              {["seeker","employer"].map(r => (
                <button key={r} style={{ flex:1, padding:"8px", borderRadius:"8px", border:"none", cursor:"pointer", fontWeight:600, fontSize:"14px", fontFamily:"'Nunito',sans-serif", background:authRole===r?"#0d9488":"transparent", color:authRole===r?"#fff":"var(--color-text-secondary)" }} onClick={() => setAuthRole(r)}>
                  {r==="seeker"?"👤 Job Seeker":"🏢 Employer"}
                </button>
              ))}
            </div>
          )}
          <FG label="Email address *"><input style={S.input} type="email" placeholder="you@company.com" value={authF.email} onChange={e => setAuthF(p => ({ ...p, email:e.target.value }))} /></FG>
          <FG label="Password *"><input style={S.input} type="password" placeholder={authMode==="register"?"At least 6 characters":"Your password"} value={authF.password} onChange={e => setAuthF(p => ({ ...p, password:e.target.value }))} /></FG>
          {authMode==="register" && (
            <>
              <FG label="Full Name *"><input style={S.input} placeholder="Alex Johnson" value={authF.name} onChange={e => setAuthF(p => ({ ...p, name:e.target.value }))} /></FG>
              {authRole==="employer" && <FG label="Company Name"><input style={S.input} placeholder="Acme Corporation" value={authF.company} onChange={e => setAuthF(p => ({ ...p, company:e.target.value }))} /></FG>}
            </>
          )}
          <button style={{ ...S.btn("primary"), width:"100%", justifyContent:"center", padding:"12px", marginTop:"0.5rem", fontSize:"15px" }} onClick={authMode==="login"?handleLogin:handleRegister}>
            {authMode==="login"?"Sign In":`Create ${authRole==="seeker"?"Seeker":"Employer"} Account`}
          </button>
          <div style={{ textAlign:"center", marginTop:"1.25rem", ...S.muted }}>
            {authMode==="login"?"Don't have an account? ":"Already have an account? "}
            <button style={{ border:"none", background:"transparent", color:"#0d9488", cursor:"pointer", fontWeight:600, fontSize:"14px", fontFamily:"'Nunito',sans-serif" }} onClick={() => setAuthMode(m => m==="login"?"register":"login")}>
              {authMode==="login"?"Sign Up":"Sign In"}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

function JobsPage({ ctx }) {
  const { jobs, searchQ, setSearchQ, filters, setFilters, go, loading } = ctx;
  const filtered = jobs.filter(j => {
    const q = searchQ.toLowerCase();
    const tags = Array.isArray(j.tags) ? j.tags : (typeof j.tags === "string" && j.tags.startsWith("[") ? JSON.parse(j.tags||"[]") : (j.tags ? j.tags.split(",").map(t=>t.trim()) : []));
    const mQ = !q || j.title.toLowerCase().includes(q) || (j.company||"").toLowerCase().includes(q) || j.location.toLowerCase().includes(q) || tags.some(t => t.toLowerCase().includes(q));
    return mQ && (!filters.type || j.type===filters.type) && (!filters.location || j.location.toLowerCase().includes(filters.location.toLowerCase()));
  });
  return (
    <div style={S.container}>
      <h2 style={S.h2}>Browse Jobs</h2>
      <div style={{ display:"flex", gap:"10px", marginBottom:"1rem", flexWrap:"wrap" }}>
        <input style={{ ...S.input, flex:1, minWidth:200 }} placeholder="🔍  Search jobs, companies, skills..." value={searchQ} onChange={e => setSearchQ(e.target.value)} />
        <select style={{ ...S.select, width:"auto", minWidth:140 }} value={filters.type} onChange={e => setFilters(p => ({ ...p, type:e.target.value }))}>
          <option value="">All Types</option>
          {["Full-time","Part-time","Contract","Internship"].map(t => <option key={t}>{t}</option>)}
        </select>
        <input style={{ ...S.input, width:160 }} placeholder="📍 Location..." value={filters.location} onChange={e => setFilters(p => ({ ...p, location:e.target.value }))} />
        {(searchQ||filters.type||filters.location) && <button style={S.btn("secondary")} onClick={() => { setSearchQ(""); setFilters({ type:"", location:"" }); }}>Clear</button>}
      </div>
      {loading ? <Spinner /> : (
        <>
          <div style={{ ...S.muted, marginBottom:"1rem" }}>{filtered.length} {filtered.length===1?"job":"jobs"} found</div>
          {filtered.length===0
            ? <div style={{ ...S.card, textAlign:"center", padding:"3rem" }}><div style={{ fontSize:"3rem", marginBottom:"1rem" }}>🔍</div><div style={S.h3}>No jobs found</div><div style={S.muted}>Try different keywords or clear filters</div></div>
            : filtered.map(j => <JobCard key={j.id} job={j} onSelect={() => go("job-detail", { job:j })} />)
          }
        </>
      )}
    </div>
  );
}

function JobDetailPage({ ctx }) {
  const { jobs, selectedJob, currentUser, apps, go, setAuthMode } = ctx;
  if (!selectedJob) return null;
  const j = jobs.find(x => x.id===selectedJob.id) || selectedJob;
  const alreadyApplied = apps.some(a => (a.jobId||a.job_id)===j.id && (a.seekerId||a.seeker_id)===currentUser?.id);
  // parse requirements and tags from DB (may be JSON strings)
  const requirements = Array.isArray(j.requirements) ? j.requirements : (typeof j.requirements === "string" && j.requirements.startsWith("[") ? JSON.parse(j.requirements||"[]") : (j.requirements ? j.requirements.split("\n").filter(Boolean) : []));
  const tags = Array.isArray(j.tags) ? j.tags : (typeof j.tags === "string" && j.tags.startsWith("[") ? JSON.parse(j.tags||"[]") : (j.tags ? j.tags.split(",").map(t=>t.trim()) : []));
  return (
    <div style={S.container}>
      <button style={S.btn("secondary")} onClick={() => go("jobs")}>← Back to Jobs</button>
      <div style={{ display:"grid", gridTemplateColumns:"1fr 300px", gap:"1.5rem", marginTop:"1rem", alignItems:"start" }}>
        <div>
          <div style={S.card}>
            <div style={{ display:"flex", gap:"16px", alignItems:"flex-start", marginBottom:"1.5rem" }}>
              <CompanyLogo text={j.logo || j.company} size={60} />
              <div style={{ flex:1 }}>
                <h1 style={{ ...S.h1, fontSize:"26px" }}>{j.title}</h1>
                <div style={{ ...S.muted, marginTop:"4px", fontSize:"16px" }}>{j.company}</div>
                <div style={{ display:"flex", gap:"8px", flexWrap:"wrap", marginTop:"10px" }}>
                  <span style={S.tag(TYPE_COLOR[j.type]||"#0d9488")}>{j.type}</span>
                  <span style={S.tag("#64748b")}>📍 {j.location}</span>
                  {j.salary && <span style={S.tag("#1d4ed8")}>💰 {j.salary}</span>}
                  {j.deadline && <span style={S.tag("#b45309")}>📅 Deadline: {fmt(j.deadline)}</span>}
                  {j.status==="filled" && <span style={S.tag("#94a3b8")}>Position Filled</span>}
                </div>
              </div>
            </div>
            <div style={S.divider} />
            <h3 style={S.h3}>About This Role</h3>
            <p style={{ lineHeight:1.8, fontSize:"15px", whiteSpace:"pre-line" }}>{j.description}</p>
            {requirements.length > 0 && (<><h3 style={{ ...S.h3, marginTop:"1.5rem" }}>Requirements</h3><ul style={{ paddingLeft:"1.25rem", lineHeight:2 }}>{requirements.map((r,i) => <li key={i} style={{ fontSize:"15px" }}>{r}</li>)}</ul></>)}
            {tags.length > 0 && (<><h3 style={{ ...S.h3, marginTop:"1.5rem" }}>Skills & Technologies</h3><div style={{ display:"flex", flexWrap:"wrap", gap:"8px" }}>{tags.map(t => <span key={t} style={S.tag("#0d9488")}>{t}</span>)}</div></>)}
          </div>
        </div>
        <div style={{ position:"sticky", top:"76px" }}>
          <div style={S.card}>
            <div style={{ textAlign:"center", marginBottom:"1.25rem" }}>
              <CompanyLogo text={j.logo || j.company} size={56} />
              <div style={{ fontWeight:700, marginTop:"10px", fontFamily:"'Syne',sans-serif" }}>{j.company}</div>
              <div style={S.muted}>{j.location}</div>
            </div>
            <div style={S.divider} />
            {j.status==="filled" ? (
              <div style={{ textAlign:"center", color:"#94a3b8", fontSize:"14px" }}>This position has been filled</div>
            ) : !currentUser ? (
              <><p style={{ ...S.muted, textAlign:"center", fontSize:"13px", marginBottom:"1rem" }}>Sign in to apply</p><button style={{ ...S.btn("primary"), width:"100%", justifyContent:"center", padding:"12px" }} onClick={() => { setAuthMode("login"); go("auth"); }}>Sign In to Apply</button></>
            ) : currentUser.role==="employer" ? (
              <div style={{ ...S.muted, textAlign:"center" }}>Employers cannot apply for jobs</div>
            ) : alreadyApplied ? (
              <div style={{ background:"#f0fdfa", border:"0.5px solid #5eead4", borderRadius:"8px", padding:"12px", textAlign:"center", color:"#0d9488", fontWeight:600 }}>✓ Application Submitted</div>
            ) : (
              <><button style={{ ...S.btn("primary"), width:"100%", justifyContent:"center", padding:"12px", fontSize:"15px" }} onClick={() => go("apply")}>Apply Now</button><div style={{ ...S.muted, textAlign:"center", fontSize:"12px", marginTop:"8px" }}>Takes ~2 minutes</div></>
            )}
          </div>
          <div style={S.card}>
            <h3 style={S.h3}>Job Details</h3>
            {[["Posted",fmt(j.postedAt||j.posted_at)],["Deadline",j.deadline?fmt(j.deadline):"Open"],["Type",j.type],["Location",j.location],["Status",j.status==="open"?"Accepting Applications":"Filled"]].map(([k,v]) => (
              <div key={k} style={{ display:"flex", justifyContent:"space-between", padding:"6px 0", borderBottom:"0.5px solid var(--color-border-tertiary)", fontSize:"14px" }}>
                <span style={S.muted}>{k}</span><span style={{ fontWeight:500 }}>{v}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

function ApplyPage({ ctx }) {
  const { selectedJob, currentUser, applyF, setApplyF, handleApply, go } = ctx;
  if (!selectedJob || !currentUser) return null;
  return (
    <div style={S.container}>
      <button style={S.btn("secondary")} onClick={() => go("job-detail")}>← Back to Job</button>
      <div style={{ maxWidth:680, margin:"1.5rem auto 0" }}>
        <div style={S.card}>
          <div style={{ display:"flex", gap:"12px", alignItems:"center", marginBottom:"1.5rem" }}>
            <CompanyLogo text={selectedJob.logo || selectedJob.company} size={44} />
            <div><h2 style={{ ...S.h2, margin:0 }}>{selectedJob.title}</h2><div style={S.muted}>{selectedJob.company} · {selectedJob.location}</div></div>
          </div>
          <div style={S.divider} />
          <h3 style={S.h3}>Your Application</h3>
          <div style={{ ...S.card, background:"var(--color-background-secondary)" }}>
            <div style={{ display:"flex", gap:"12px", alignItems:"center" }}>
              <UserAvatar name={currentUser.name} size={44} />
              <div><div style={{ fontWeight:700 }}>{currentUser.name}</div><div style={S.muted}>{currentUser.email}</div>{currentUser.title && <div style={S.muted}>{currentUser.title}</div>}</div>
            </div>
          </div>
          <FG label="Cover Letter *">
            <textarea style={{ ...S.textarea, minHeight:"180px" }} placeholder={`Dear Hiring Team,\n\nI am excited to apply for the ${selectedJob.title} position...\n\nBest regards,\n${currentUser.name}`} value={applyF.coverLetter} onChange={e => setApplyF(p => ({ ...p, coverLetter:e.target.value }))} />
          </FG>
          <div style={{ display:"flex", gap:"10px", marginTop:"0.5rem" }}>
            <button style={{ ...S.btn("primary"), flex:1, justifyContent:"center", padding:"12px", fontSize:"15px" }} onClick={handleApply}>Submit Application</button>
            <button style={S.btn("secondary")} onClick={() => go("job-detail")}>Cancel</button>
          </div>
        </div>
      </div>
    </div>
  );
}

function SeekerDashboard({ ctx }) {
  const { currentUser, jobs, apps, go } = ctx;
  if (!currentUser || currentUser.role!=="seeker") return null;
  const myApps = apps.filter(a => (a.seekerId||a.seeker_id)===currentUser.id);
  const stats = { total:myApps.length, reviewing:myApps.filter(a=>a.status==="reviewing").length, interview:myApps.filter(a=>a.status==="interview").length, hired:myApps.filter(a=>a.status==="hired").length };
  return (
    <div style={S.container}>
      <div style={{ display:"flex", alignItems:"center", justifyContent:"space-between", marginBottom:"1.5rem" }}>
        <div><h2 style={S.h2}>My Dashboard</h2><p style={S.muted}>Welcome back, {currentUser.name}</p></div>
        <button style={S.btn("ghost")} onClick={() => go("profile")}>Edit Profile</button>
      </div>
      <div style={{ display:"grid", gridTemplateColumns:"repeat(4,1fr)", gap:"12px", marginBottom:"1.5rem" }}>
        {[["💼","Applied",stats.total],["👀","Reviewing",stats.reviewing],["🎯","Interviews",stats.interview],["🎉","Hired",stats.hired]].map(([ic,t,v]) => (
          <div key={t} style={S.stat}><div style={{ fontSize:"20px", marginBottom:"4px" }}>{ic}</div><div style={{ fontSize:"22px", fontWeight:700, fontFamily:"'Syne',sans-serif" }}>{v}</div><div style={{ ...S.muted, fontSize:"12px" }}>{t}</div></div>
        ))}
      </div>
      <div style={{ display:"grid", gridTemplateColumns:"1fr 300px", gap:"1.5rem", alignItems:"start" }}>
        <div>
          <h3 style={S.h3}>My Applications</h3>
          {myApps.length===0 ? (
            <div style={{ ...S.card, textAlign:"center", padding:"3rem" }}><div style={{ fontSize:"3rem" }}>📭</div><div style={S.h3}>No applications yet</div><div style={S.muted}>Start applying for jobs!</div><button style={{ ...S.btn("primary"), marginTop:"1rem" }} onClick={() => go("jobs")}>Browse Jobs</button></div>
          ) : myApps.map(a => {
            const j = jobs.find(x => x.id===(a.jobId||a.job_id));
            if (!j) return null;
            return (
              <div key={a.id} style={S.card}>
                <div style={{ display:"flex", gap:"12px", alignItems:"flex-start" }}>
                  <CompanyLogo text={j.logo || j.company} size={40} />
                  <div style={{ flex:1 }}>
                    <div style={{ display:"flex", justifyContent:"space-between", alignItems:"flex-start" }}>
                      <div><div style={{ fontWeight:700, cursor:"pointer", color:"#0d9488" }} onClick={() => go("job-detail", { job:j })}>{j.title}</div><div style={S.muted}>{j.company} · {j.location}</div></div>
                      <span style={{ ...S.tag(APP_COLOR[a.status]||"#64748b"), fontSize:"11px" }}>{APP_LABEL[a.status]}</span>
                    </div>
                    <div style={{ ...S.muted, fontSize:"12px", marginTop:"8px" }}>Applied {fmt(a.appliedAt||a.applied_at)}</div>
                    {a.coverLetter && <p style={{ ...S.muted, fontSize:"13px", marginTop:"8px", lineHeight:1.6 }}>{(a.coverLetter||a.cover_letter||"").slice(0,120)}...</p>}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
        <div>
          <h3 style={S.h3}>Explore More</h3>
          {jobs.filter(j => j.status==="open" && !myApps.find(a => (a.jobId||a.job_id)===j.id)).slice(0,3).map(j => (
            <div key={j.id} style={{ ...S.card, padding:"1rem", cursor:"pointer" }} onClick={() => go("job-detail", { job:j })}>
              <div style={{ display:"flex", gap:"10px", alignItems:"center" }}><CompanyLogo text={j.logo || j.company} size={36} /><div><div style={{ fontWeight:600, fontSize:"14px" }}>{j.title}</div><div style={{ ...S.muted, fontSize:"12px" }}>{j.company}</div></div></div>
            </div>
          ))}
          <button style={{ ...S.btn("ghost"), width:"100%", justifyContent:"center", marginTop:"0.5rem" }} onClick={() => go("jobs")}>All Jobs →</button>
        </div>
      </div>
    </div>
  );
}

function EmployerDashboard({ ctx }) {
  const { currentUser, jobs, apps, go, setEditingJob, setJobF, deleteJob, toggleStatus, setAppsJobId } = ctx;
  if (!currentUser || currentUser.role!=="employer") return null;
  const myJobs = jobs.filter(j => (j.employerId||j.employer_id)===currentUser.id);
  const totalApps = myJobs.reduce((s,j) => s + apps.filter(a => (a.jobId||a.job_id)===j.id).length, 0);
  return (
    <div style={S.container}>
      <div style={{ display:"flex", alignItems:"center", justifyContent:"space-between", marginBottom:"1.5rem" }}>
        <div><h2 style={S.h2}>Employer Dashboard</h2><p style={S.muted}>{currentUser.company||currentUser.name}</p></div>
        <div style={{ display:"flex", gap:"10px" }}>
          <button style={S.btn("secondary")} onClick={() => go("profile")}>Company Profile</button>
          <button style={S.btn("primary")} onClick={() => { setEditingJob(null); setJobF({ ...EMPTY_JOB }); go("post-job"); }}>+ Post a Job</button>
        </div>
      </div>
      <div style={{ display:"grid", gridTemplateColumns:"repeat(4,1fr)", gap:"12px", marginBottom:"1.5rem" }}>
        {[["📋","Total",myJobs.length],["🟢","Open",myJobs.filter(j=>j.status==="open").length],["✅","Filled",myJobs.filter(j=>j.status==="filled").length],["👥","Applicants",totalApps]].map(([ic,t,v]) => (
          <div key={t} style={S.stat}><div style={{ fontSize:"20px", marginBottom:"4px" }}>{ic}</div><div style={{ fontSize:"22px", fontWeight:700, fontFamily:"'Syne',sans-serif" }}>{v}</div><div style={{ ...S.muted, fontSize:"12px" }}>{t}</div></div>
        ))}
      </div>
      <h3 style={S.h3}>My Job Listings</h3>
      {myJobs.length===0 ? (
        <div style={{ ...S.card, textAlign:"center", padding:"3rem" }}><div style={{ fontSize:"3rem" }}>📝</div><div style={S.h3}>No listings yet</div><div style={S.muted}>Post your first job</div><button style={{ ...S.btn("primary"), marginTop:"1rem" }} onClick={() => { setEditingJob(null); setJobF({ ...EMPTY_JOB }); go("post-job"); }}>Post a Job</button></div>
      ) : myJobs.map(j => {
        const cnt = apps.filter(a => (a.jobId||a.job_id)===j.id).length;
        return (
          <div key={j.id} style={{ ...S.card, borderLeft:`3px solid ${STATUS_COLOR[j.status]||"#0d9488"}` }}>
            <div style={{ display:"flex", alignItems:"center", justifyContent:"space-between", flexWrap:"wrap", gap:"8px" }}>
              <div><div style={{ fontWeight:700, fontSize:"16px", fontFamily:"'Syne',sans-serif" }}>{j.title}</div><div style={S.muted}>{j.location} · {j.type} · Posted {fmt(j.postedAt||j.posted_at)}</div></div>
              <div style={{ display:"flex", gap:"8px", flexWrap:"wrap", alignItems:"center" }}>
                <span style={S.tag(STATUS_COLOR[j.status]||"#0d9488")}>{j.status==="open"?"Open":"Filled"}</span>
                {cnt>0 && <span style={S.tag("#7c3aed")}>{cnt} applicant{cnt!==1?"s":""}</span>}
              </div>
            </div>
            <div style={{ display:"flex", gap:"8px", marginTop:"12px", flexWrap:"wrap" }}>
              {cnt>0 && <button style={S.btn("primary")} onClick={() => { setAppsJobId(j.id); go("applicants"); }}>View Applicants</button>}
              <button style={S.btn("secondary")} onClick={() => {
                const requirements = Array.isArray(j.requirements) ? j.requirements : (typeof j.requirements === "string" && j.requirements.startsWith("[") ? JSON.parse(j.requirements||"[]") : (j.requirements ? j.requirements.split("\n").filter(Boolean) : []));
                const tags = Array.isArray(j.tags) ? j.tags : (typeof j.tags === "string" && j.tags.startsWith("[") ? JSON.parse(j.tags||"[]") : (j.tags ? j.tags.split(",").map(t=>t.trim()) : []));
                setEditingJob(j);
                setJobF({ title:j.title, description:j.description, requirements:requirements.join("\n"), location:j.location, type:j.type, salary:j.salary||"", deadline:j.deadline||"", tags:tags.join(", ") });
                go("post-job");
              }}>Edit</button>
              <button style={S.btn("secondary")} onClick={() => toggleStatus(j.id)}>{j.status==="open"?"Mark Filled":"Reopen"}</button>
              <button style={S.btn("danger")} onClick={() => { if (window.confirm("Delete this listing?")) deleteJob(j.id); }}>Delete</button>
            </div>
          </div>
        );
      })}
    </div>
  );
}

function PostJobPage({ ctx }) {
  const { editingJob, setEditingJob, jobF, setJobF, handlePostJob, go } = ctx;
  return (
    <div style={S.container}>
      <button style={S.btn("secondary")} onClick={() => { setEditingJob(null); go("employer-dashboard"); }}>← Back</button>
      <div style={{ maxWidth:720, margin:"1.5rem auto 0" }}>
        <h2 style={S.h2}>{editingJob?"Edit Job Listing":"Post a New Job"}</h2>
        <div style={S.card}>
          <div style={S.grid2}>
            <FG label="Job Title *"><input style={S.input} placeholder="e.g. Senior React Developer" value={jobF.title} onChange={e => setJobF(p => ({ ...p, title:e.target.value }))} /></FG>
            <FG label="Location *"><input style={S.input} placeholder="e.g. San Francisco, CA or Remote" value={jobF.location} onChange={e => setJobF(p => ({ ...p, location:e.target.value }))} /></FG>
          </div>
          <div style={S.grid2}>
            <FG label="Job Type"><select style={S.select} value={jobF.type} onChange={e => setJobF(p => ({ ...p, type:e.target.value }))}>{["Full-time","Part-time","Contract","Internship"].map(t => <option key={t}>{t}</option>)}</select></FG>
            <FG label="Salary Range"><input style={S.input} placeholder="e.g. $80,000 – $120,000" value={jobF.salary} onChange={e => setJobF(p => ({ ...p, salary:e.target.value }))} /></FG>
          </div>
          <div style={S.grid2}>
            <FG label="Application Deadline"><input style={S.input} type="date" value={jobF.deadline} onChange={e => setJobF(p => ({ ...p, deadline:e.target.value }))} /></FG>
            <FG label="Tags / Skills (comma-separated)"><input style={S.input} placeholder="React, TypeScript, Node.js" value={jobF.tags} onChange={e => setJobF(p => ({ ...p, tags:e.target.value }))} /></FG>
          </div>
          <FG label="Job Description *"><textarea style={{ ...S.textarea, minHeight:"160px" }} placeholder="Describe the role, responsibilities, team culture..." value={jobF.description} onChange={e => setJobF(p => ({ ...p, description:e.target.value }))} /></FG>
          <FG label="Requirements (one per line)"><textarea style={{ ...S.textarea, minHeight:"120px" }} placeholder={"5+ years React experience\nTypeScript proficiency\nStrong communication skills"} value={jobF.requirements} onChange={e => setJobF(p => ({ ...p, requirements:e.target.value }))} /></FG>
          <div style={{ display:"flex", gap:"10px", marginTop:"0.5rem" }}>
            <button style={{ ...S.btn("primary"), flex:1, justifyContent:"center", padding:"12px", fontSize:"15px" }} onClick={handlePostJob}>{editingJob?"Save Changes":"Post Job Listing"}</button>
            <button style={S.btn("secondary")} onClick={() => { setEditingJob(null); setJobF({ ...EMPTY_JOB }); go("employer-dashboard"); }}>Cancel</button>
          </div>
        </div>
      </div>
    </div>
  );
}

function ApplicantsPage({ ctx }) {
  const { jobs, apps, appsJobId, go, updateAppStatus } = ctx;
  const [applicantDetails, setApplicantDetails] = useState({});
  const appsJob = jobs.find(j => j.id===appsJobId);
  const jobApps = apps.filter(a => (a.jobId||a.job_id)===appsJobId);

  useEffect(() => {
    // Fetch seeker details for each applicant
    jobApps.forEach(a => {
      const seekerId = a.seekerId || a.seeker_id;
      if (seekerId && !applicantDetails[seekerId]) {
        fetch(`${API}/users/${seekerId}`)
          .then(r => r.json())
          .then(user => setApplicantDetails(prev => ({ ...prev, [seekerId]: user })))
          .catch(() => {});
      }
    });
  }, [jobApps.length]);

  if (!appsJob) return null;
  const statusOpts = ["applied","reviewing","interview","rejected","hired"];
  return (
    <div style={S.container}>
      <button style={S.btn("secondary")} onClick={() => go("employer-dashboard")}>← Back to Dashboard</button>
      <div style={{ marginTop:"1.5rem" }}>
        <div style={{ display:"flex", gap:"12px", alignItems:"center", marginBottom:"1.5rem" }}>
          <CompanyLogo text={appsJob.logo || appsJob.company} size={44} />
          <div><h2 style={{ ...S.h2, margin:0 }}>{appsJob.title}</h2><p style={{ ...S.muted, margin:0 }}>Applicants: {jobApps.length}</p></div>
        </div>
        {jobApps.length===0 ? (
          <div style={{ ...S.card, textAlign:"center", padding:"3rem" }}><div style={{ fontSize:"3rem" }}>📭</div><div style={S.h3}>No applicants yet</div><div style={S.muted}>Share your listing to attract candidates</div></div>
        ) : jobApps.map(a => {
          const seekerId = a.seekerId || a.seeker_id;
          const seeker = applicantDetails[seekerId];
          return (
            <div key={a.id} style={S.card}>
              <div style={{ display:"flex", gap:"12px", alignItems:"flex-start" }}>
                <UserAvatar name={seeker?.name || "?"} size={48} />
                <div style={{ flex:1 }}>
                  <div style={{ display:"flex", justifyContent:"space-between", alignItems:"flex-start", flexWrap:"wrap", gap:"8px" }}>
                    <div>
                      <div style={{ fontWeight:700, fontSize:"16px", fontFamily:"'Syne',sans-serif" }}>{seeker?.name || "Loading..."}</div>
                      <div style={S.muted}>{seeker?.email || ""}{seeker?.title?` · ${seeker.title}`:""}</div>
                      {seeker?.location && <div style={S.muted}>{seeker.location}</div>}
                    </div>
                    <div style={{ display:"flex", gap:"8px", alignItems:"center" }}>
                      <span style={{ ...S.tag(APP_COLOR[a.status]||"#64748b"), fontSize:"12px" }}>{APP_LABEL[a.status]}</span>
                      <select style={{ ...S.select, width:"auto", fontSize:"13px", padding:"4px 8px" }} value={a.status} onChange={e => updateAppStatus(a.id, e.target.value)}>
                        {statusOpts.map(s => <option key={s} value={s}>{APP_LABEL[s]}</option>)}
                      </select>
                    </div>
                  </div>
                  {a.coverLetter && (<><div style={{ ...S.divider, margin:"12px 0" }} /><div style={S.label}>Cover Letter</div><p style={{ fontSize:"14px", lineHeight:1.7, color:"var(--color-text-secondary)", margin:0 }}>{a.coverLetter||a.cover_letter}</p></>)}
                  <div style={{ ...S.muted, fontSize:"12px", marginTop:"8px" }}>Applied {fmt(a.appliedAt||a.applied_at)}</div>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

function ProfilePage({ ctx }) {
  const { currentUser, profileEdit, setProfileEdit, profileF, setProfileF, saveProfile } = ctx;
  if (!currentUser) return null;
  const isSeeker = currentUser.role==="seeker";
  const startEdit = () => { setProfileF({ ...currentUser }); setProfileEdit(true); };
  const cancelEdit = () => { setProfileEdit(false); setProfileF({}); };
  const skills = Array.isArray(currentUser.skills) ? currentUser.skills : (typeof currentUser.skills === "string" && currentUser.skills ? currentUser.skills.split(",").map(s=>s.trim()) : []);
  return (
    <div style={S.container}>
      <div style={{ maxWidth:700, margin:"0 auto" }}>
        <div style={{ display:"flex", justifyContent:"space-between", alignItems:"center", marginBottom:"1rem" }}>
          <h2 style={S.h2}>{isSeeker?"My Profile":"Company Profile"}</h2>
          {!profileEdit
            ? <button style={S.btn("ghost")} onClick={startEdit}>Edit Profile</button>
            : <div style={{ display:"flex", gap:"8px" }}><button style={S.btn("primary")} onClick={saveProfile}>Save</button><button style={S.btn("secondary")} onClick={cancelEdit}>Cancel</button></div>
          }
        </div>
        {!profileEdit ? (
          <div style={S.card}>
            <div style={{ display:"flex", gap:"16px", alignItems:"flex-start", marginBottom:"1.5rem" }}>
              {isSeeker ? <UserAvatar name={currentUser.name} size={64} /> : <CompanyLogo text={currentUser.logo||currentUser.company?.slice(0,2)} size={64} />}
              <div>
                <h3 style={{ ...S.h3, fontSize:"22px" }}>{currentUser.name}</h3>
                {isSeeker ? <div style={{ ...S.muted, fontSize:"15px" }}>{currentUser.title||"—"}</div> : <div style={{ ...S.muted, fontSize:"15px" }}>{currentUser.industry||"—"} · {currentUser.size||"—"} employees</div>}
                {currentUser.location && <div style={S.muted}>📍 {currentUser.location}</div>}
                {currentUser.website && <div style={{ color:"#0d9488", fontSize:"14px" }}>🌐 {currentUser.website}</div>}
              </div>
            </div>
            <div style={S.divider} />
            <div style={{ marginBottom:"1rem" }}><div style={{ ...S.label, marginBottom:"8px" }}>About</div><p style={{ fontSize:"15px", lineHeight:1.7, margin:0 }}>{currentUser.about||"No bio added yet."}</p></div>
            {isSeeker && skills.length>0 && <div style={{ marginBottom:"1rem" }}><div style={{ ...S.label, marginBottom:"8px" }}>Skills</div><div style={{ display:"flex", flexWrap:"wrap", gap:"6px" }}>{skills.map(s => <span key={s} style={S.tag("#0d9488")}>{s}</span>)}</div></div>}
            <div style={S.grid2}>
              {isSeeker && currentUser.experience && <div><div style={S.label}>Experience</div><div style={{ fontSize:"14px" }}>{currentUser.experience}</div></div>}
              {isSeeker && currentUser.education  && <div><div style={S.label}>Education</div><div style={{ fontSize:"14px" }}>{currentUser.education}</div></div>}
              {isSeeker && currentUser.phone      && <div><div style={S.label}>Phone</div><div style={{ fontSize:"14px" }}>{currentUser.phone}</div></div>}
              {isSeeker && currentUser.linkedin   && <div><div style={S.label}>LinkedIn</div><div style={{ fontSize:"14px", color:"#0d9488" }}>{currentUser.linkedin}</div></div>}
              {!isSeeker && currentUser.founded   && <div><div style={S.label}>Founded</div><div style={{ fontSize:"14px" }}>{currentUser.founded}</div></div>}
              {!isSeeker && currentUser.size      && <div><div style={S.label}>Company Size</div><div style={{ fontSize:"14px" }}>{currentUser.size}</div></div>}
              {!isSeeker && currentUser.industry  && <div><div style={S.label}>Industry</div><div style={{ fontSize:"14px" }}>{currentUser.industry}</div></div>}
            </div>
          </div>
        ) : (
          <div style={S.card}>
            <FG label="Full Name"><input style={S.input} value={profileF.name||""} onChange={e => setProfileF(p => ({ ...p, name:e.target.value }))} /></FG>
            {isSeeker && <FG label="Professional Title"><input style={S.input} value={profileF.title||""} onChange={e => setProfileF(p => ({ ...p, title:e.target.value }))} /></FG>}
            {!isSeeker && <FG label="Company Name"><input style={S.input} value={profileF.company||""} onChange={e => setProfileF(p => ({ ...p, company:e.target.value }))} /></FG>}
            <FG label="Location"><input style={S.input} placeholder="City, Country" value={profileF.location||""} onChange={e => setProfileF(p => ({ ...p, location:e.target.value }))} /></FG>
            <FG label="About"><textarea style={S.textarea} value={profileF.about||""} onChange={e => setProfileF(p => ({ ...p, about:e.target.value }))} /></FG>
            {isSeeker && (<>
              <FG label="Skills (comma-separated)"><input style={S.input} placeholder="React, Python, Figma..." value={(Array.isArray(profileF.skills)?profileF.skills:(profileF.skills||"").split(",").map(s=>s.trim()).filter(Boolean)).join(", ")} onChange={e => setProfileF(p => ({ ...p, skills:e.target.value.split(",").map(s=>s.trim()).filter(Boolean) }))} /></FG>
              <div style={S.grid2}>
                <FG label="Experience"><input style={S.input} value={profileF.experience||""} onChange={e => setProfileF(p => ({ ...p, experience:e.target.value }))} /></FG>
                <FG label="Phone"><input style={S.input} value={profileF.phone||""} onChange={e => setProfileF(p => ({ ...p, phone:e.target.value }))} /></FG>
              </div>
              <FG label="Education"><input style={S.input} value={profileF.education||""} onChange={e => setProfileF(p => ({ ...p, education:e.target.value }))} /></FG>
              <div style={S.grid2}>
                <FG label="LinkedIn"><input style={S.input} value={profileF.linkedin||""} onChange={e => setProfileF(p => ({ ...p, linkedin:e.target.value }))} /></FG>
                <FG label="GitHub"><input style={S.input} value={profileF.github||""} onChange={e => setProfileF(p => ({ ...p, github:e.target.value }))} /></FG>
              </div>
            </>)}
            {!isSeeker && (<>
              <div style={S.grid2}>
                <FG label="Industry"><input style={S.input} value={profileF.industry||""} onChange={e => setProfileF(p => ({ ...p, industry:e.target.value }))} /></FG>
                <FG label="Company Size"><input style={S.input} value={profileF.size||""} onChange={e => setProfileF(p => ({ ...p, size:e.target.value }))} /></FG>
              </div>
              <div style={S.grid2}>
                <FG label="Founded"><input style={S.input} value={profileF.founded||""} onChange={e => setProfileF(p => ({ ...p, founded:e.target.value }))} /></FG>
                <FG label="Website"><input style={S.input} value={profileF.website||""} onChange={e => setProfileF(p => ({ ...p, website:e.target.value }))} /></FG>
              </div>
            </>)}
          </div>
        )}
      </div>
    </div>
  );
}

// ── Root Component ────────────────────────────────────────────────────────────
export default function JobPortal() {
  const [jobs,        setJobs]        = useState([]);
  const [apps,        setApps]        = useState([]);
  const [currentUser, setCurrentUser] = useState(null);
  const [view,        setView]        = useState("home");
  const [selectedJob, setSelectedJob] = useState(null);
  const [authMode,    setAuthMode]    = useState("login");
  const [authRole,    setAuthRole]    = useState("seeker");
  const [searchQ,     setSearchQ]     = useState("");
  const [filters,     setFilters]     = useState({ type:"", location:"" });
  const [editingJob,  setEditingJob]  = useState(null);
  const [appsJobId,   setAppsJobId]   = useState(null);
  const [notif,       setNotif]       = useState(null);
  const [profileEdit, setProfileEdit] = useState(false);
  const [authF,       setAuthF]       = useState({ name:"", email:"", password:"", company:"" });
  const [applyF,      setApplyF]      = useState({ coverLetter:"" });
  const [jobF,        setJobF]        = useState({ ...EMPTY_JOB });
  const [profileF,    setProfileF]    = useState({});
  const [loading, setLoading] = useState(true);

  const toast = (msg, type="success") => { setNotif({ msg, type }); setTimeout(() => setNotif(null), 3500); };

  const go = (v, extra={}) => {
    setView(v);
    if (extra.job !== undefined) setSelectedJob(extra.job);
    window.scrollTo(0, 0);
  };

  // ── Load jobs from DB on mount ──
  useEffect(() => {
  fetch(`${API}/jobs`)
    .then(r => r.json())
    .then(data => { setJobs(data); setLoading(false); })
    .catch(() => { toast("Could not connect to server", "error"); setLoading(false); });
}, []);

  // ── Load applications when user logs in ──
  useEffect(() => {
    if (!currentUser) return;
    fetch(`${API}/applications/${currentUser.id}`)
      .then(r => r.json())
      .then(data => setApps(data))
      .catch(() => {});
  }, [currentUser?.id]);

  const logout = () => { setCurrentUser(null); setApps([]); go("home"); toast("Logged out"); };

  // ── Auth ──
  const handleLogin = async () => {
    if (!authF.email || !authF.password) return toast("Please fill all fields", "error");
    try {
      const res = await fetch(`${API}/login`, {
        method:"POST", headers:{ "Content-Type":"application/json" },
        body: JSON.stringify({ email:authF.email, password:authF.password })
      });
      if (!res.ok) { const msg = await res.text(); return toast(msg || "Login failed", "error"); }
      const user = await res.json();
      setCurrentUser(user);
      setAuthF({ name:"", email:"", password:"", company:"" });
      toast(`Welcome back, ${user.name}!`);
      go(user.role==="employer" ? "employer-dashboard" : "seeker-dashboard");
    } catch { toast("Server error", "error"); }
  };

  const handleRegister = async () => {
    if (!authF.name || !authF.email || !authF.password) return toast("Please fill all required fields", "error");
    if (authF.password.length < 6) return toast("Password must be at least 6 characters", "error");
    const id = `u${Date.now()}`;
    try {
      const res = await fetch(`${API}/register`, {
        method:"POST", headers:{ "Content-Type":"application/json" },
        body: JSON.stringify({ id, name:authF.name, email:authF.email, password:authF.password, role:authRole, company:authF.company||authF.name })
      });
      if (!res.ok) { const msg = await res.text(); return toast(msg || "Registration failed", "error"); }
      // Auto-login after register
      const loginRes = await fetch(`${API}/login`, {
        method:"POST", headers:{ "Content-Type":"application/json" },
        body: JSON.stringify({ email:authF.email, password:authF.password })
      });
      const user = await loginRes.json();
      setCurrentUser(user);
      setAuthF({ name:"", email:"", password:"", company:"" });
      toast(`Welcome, ${user.name}!`);
      go(authRole==="employer" ? "employer-dashboard" : "seeker-dashboard");
    } catch { toast("Server error", "error"); }
  };

  // ── Apply ──
  const handleApply = async () => {
    if (!applyF.coverLetter.trim()) return toast("Please write a cover letter", "error");
    if (apps.some(a => (a.jobId||a.job_id)===selectedJob.id && (a.seekerId||a.seeker_id)===currentUser.id)) return toast("Already applied", "error");
    const id = `a${Date.now()}`;
    const appliedAt = new Date().toISOString().split("T")[0];
    try {
      const res = await fetch(`${API}/apply`, {
        method:"POST", headers:{ "Content-Type":"application/json" },
        body: JSON.stringify({ id, jobId:selectedJob.id, seekerId:currentUser.id, status:"applied", coverLetter:applyF.coverLetter, appliedAt })
      });
      if (!res.ok) return toast("Failed to submit application", "error");
      setApps(p => [...p, { id, jobId:selectedJob.id, seekerId:currentUser.id, status:"applied", appliedAt, coverLetter:applyF.coverLetter }]);
      setApplyF({ coverLetter:"" });
      toast("Application submitted! 🎉");
      go("seeker-dashboard");
    } catch { toast("Server error", "error"); }
  };

  // ── Post / Edit Job ──
  const handlePostJob = async () => {
    if (!jobF.title || !jobF.description || !jobF.location) return toast("Title, description & location are required", "error");
    const requirements = jobF.requirements ? jobF.requirements.split("\n").filter(Boolean) : [];
    const tags = jobF.tags ? jobF.tags.split(",").map(t => t.trim()).filter(Boolean) : [];

    if (editingJob) {
      try {
        const res = await fetch(`${API}/jobs/${editingJob.id}`, {
          method:"PUT", headers:{ "Content-Type":"application/json" },
          body: JSON.stringify({ ...jobF, requirements:JSON.stringify(requirements), tags:JSON.stringify(tags) })
        });
        if (!res.ok) return toast("Failed to update job", "error");
        setJobs(p => p.map(j => j.id===editingJob.id ? { ...j, ...jobF, requirements, tags } : j));
        toast("Job updated!");
      } catch { toast("Server error", "error"); return; }
    } else {
      const id = `j${Date.now()}`;
      const postedAt = new Date().toISOString().split("T")[0];
      const company = currentUser.company || currentUser.name;
      const logo = company.slice(0,2).toUpperCase();
      try {
        const res = await fetch(`${API}/jobs`, {
          method:"POST", headers:{ "Content-Type":"application/json" },
          body: JSON.stringify({ id, employerId:currentUser.id, company, logo, ...jobF, requirements:JSON.stringify(requirements), tags:JSON.stringify(tags), status:"open", postedAt })
        });
        if (!res.ok) return toast("Failed to post job", "error");
        setJobs(p => [...p, { id, employerId:currentUser.id, company, logo, ...jobF, requirements, tags, status:"open", postedAt }]);
        toast("Job posted!");
      } catch { toast("Server error", "error"); return; }
    }
    setEditingJob(null);
    setJobF({ ...EMPTY_JOB });
    go("employer-dashboard");
  };

  // ── Delete Job ──
  const deleteJob = async (id) => {
    try {
      await fetch(`${API}/jobs/${id}`, { method:"DELETE" });
      setJobs(p => p.filter(j => j.id!==id));
      setApps(p => p.filter(a => (a.jobId||a.job_id)!==id));
      toast("Job deleted");
    } catch { toast("Failed to delete", "error"); }
  };

  // ── Toggle Job Status ──
  const toggleStatus = async (id) => {
    const job = jobs.find(j => j.id===id);
    const newStatus = job?.status==="open" ? "filled" : "open";
    try {
      await fetch(`${API}/jobs/${id}/status`, {
        method:"PATCH", headers:{ "Content-Type":"application/json" },
        body: JSON.stringify({ status:newStatus })
      });
      setJobs(p => p.map(j => j.id===id ? { ...j, status:newStatus } : j));
    } catch { toast("Failed to update status", "error"); }
  };

  // ── Update Application Status ──
  const updateAppStatus = async (id, status) => {
    try {
      await fetch(`${API}/applications/${id}/status`, {
        method:"PATCH", headers:{ "Content-Type":"application/json" },
        body: JSON.stringify({ status })
      });
      setApps(p => p.map(a => a.id===id ? { ...a, status } : a));
      toast(`Marked as ${status}`);
    } catch { toast("Failed to update", "error"); }
  };

  // ── Save Profile ──
  const saveProfile = async () => {
    try {
      const skills = Array.isArray(profileF.skills) ? profileF.skills.join(",") : (profileF.skills||"");
      const res = await fetch(`${API}/users/${currentUser.id}`, {
        method:"PUT", headers:{ "Content-Type":"application/json" },
        body: JSON.stringify({ ...profileF, skills })
      });
      if (!res.ok) return toast("Failed to update profile", "error");
      const updated = { ...currentUser, ...profileF };
      setCurrentUser(updated);
      setProfileEdit(false);
      toast("Profile updated!");
    } catch { toast("Server error", "error"); }
  };

  const ctx = {
    jobs, apps, currentUser, setCurrentUser,
    view, go, logout, loading,
    selectedJob, setSelectedJob,
    authMode, setAuthMode, authRole, setAuthRole,
    authF, setAuthF,
    applyF, setApplyF,
    jobF, setJobF,
    editingJob, setEditingJob,
    appsJobId, setAppsJobId,
    profileEdit, setProfileEdit,
    profileF, setProfileF,
    searchQ, setSearchQ,
    filters, setFilters,
    handleLogin, handleRegister, handleApply, handlePostJob,
    deleteJob, toggleStatus, updateAppStatus, saveProfile,
  };

  const pageMap = {
    home:               <HomePage          ctx={ctx} />,
    auth:               <AuthPage          ctx={ctx} />,
    jobs:               <JobsPage          ctx={ctx} />,
    "job-detail":       <JobDetailPage     ctx={ctx} />,
    apply:              <ApplyPage         ctx={ctx} />,
    "seeker-dashboard": <SeekerDashboard   ctx={ctx} />,
    "employer-dashboard":<EmployerDashboard ctx={ctx} />,
    "post-job":         <PostJobPage       ctx={ctx} />,
    applicants:         <ApplicantsPage    ctx={ctx} />,
    profile:            <ProfilePage       ctx={ctx} />,
  };

  return (
    <>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Syne:wght@400;600;700;800&family=Nunito:wght@400;500;600;700&display=swap');
        *{box-sizing:border-box;margin:0;padding:0;}
        input,textarea,select,button{font-family:'Nunito',sans-serif;}
        input:focus,textarea:focus,select:focus{outline:2px solid #0d9488;outline-offset:1px;}
        ::-webkit-scrollbar{width:6px;}::-webkit-scrollbar-thumb{background:#cbd5e1;border-radius:10px;}
      `}</style>
      <Toast notification={notif} />
      <div style={S.page}>
        <NavBar ctx={ctx} />
        <main>{pageMap[view] || <HomePage ctx={ctx} />}</main>
        <footer style={{ background:"var(--color-background-primary)", borderTop:"0.5px solid var(--color-border-tertiary)", padding:"2rem 1.5rem", marginTop:"4rem", textAlign:"center" }}>
          <div style={{ ...S.navBrand, justifyContent:"center" }} onClick={() => go("home")}><span style={{ fontSize:"22px" }}>◈</span> JobPortal</div>
          <p style={{ ...S.muted, marginTop:"0.5rem", fontSize:"13px" }}>Open-source job portal · Built with React · MIT License</p>
          <div style={{ display:"flex", gap:"1rem", justifyContent:"center", marginTop:"1rem", flexWrap:"wrap" }}>
            {[["Browse Jobs","jobs"],["Sign Up","auth"],["Sign In","auth"]].map(([l,v]) => (
              <span key={l} style={{ ...S.muted, cursor:"pointer", fontSize:"13px" }} onClick={() => go(v)}>{l}</span>
            ))}
          </div>
        </footer>
      </div>
    </>
  );
}

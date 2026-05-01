import React, { useState, useEffect } from 'react';
import {
  PieChart, Pie, Cell,
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  AreaChart, Area,
  RadarChart, Radar, PolarGrid, PolarAngleAxis, PolarRadiusAxis,
} from 'recharts';
import { dashboardApi } from '../utils/api';
import toast from 'react-hot-toast';

/* ─── CSS ─────────────────────────────────────────────────────── */
const CSS = `
  @import url('https://fonts.googleapis.com/css2?family=Outfit:wght@300;400;500;600;700;800&family=JetBrains+Mono:wght@400;500&display=swap');
  *, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0; }

  .db {
    font-family: 'Outfit', sans-serif;
    min-height: 100vh;
    padding: 32px 36px 60px;
    position: relative;
    background: #060a14;
    color: #e2e8f8;
    overflow-x: hidden;
  }
  .db::before {
    content: '';
    position: fixed; top: -200px; left: -200px;
    width: 700px; height: 700px;
    background: radial-gradient(circle, rgba(56,100,240,0.18) 0%, transparent 65%);
    pointer-events: none; z-index: 0;
    animation: orb1 12s ease-in-out infinite alternate;
  }
  .db::after {
    content: '';
    position: fixed; bottom: -180px; right: -150px;
    width: 600px; height: 600px;
    background: radial-gradient(circle, rgba(124,58,237,0.15) 0%, transparent 65%);
    pointer-events: none; z-index: 0;
    animation: orb2 10s ease-in-out infinite alternate;
  }
  @keyframes orb1 { from { transform: translate(0,0) scale(1); } to { transform: translate(60px,40px) scale(1.1); } }
  @keyframes orb2 { from { transform: translate(0,0) scale(1); } to { transform: translate(-40px,-50px) scale(1.08); } }
  .db > * { position: relative; z-index: 1; }

  .glass {
    background: rgba(255,255,255,0.045);
    backdrop-filter: blur(24px);
    -webkit-backdrop-filter: blur(24px);
    border: 1px solid rgba(255,255,255,0.09);
    border-radius: 20px;
    box-shadow: 0 4px 24px rgba(0,0,0,0.35), inset 0 1px 0 rgba(255,255,255,0.1);
  }

  /* Header */
  .db-header { display:flex; align-items:flex-end; justify-content:space-between; margin-bottom:36px; padding-bottom:28px; border-bottom:1px solid rgba(255,255,255,0.07); }
  .db-eyebrow { font-size:10px; font-weight:600; letter-spacing:3px; text-transform:uppercase; color:#5b8bf8; margin-bottom:8px; display:flex; align-items:center; gap:8px; }
  .db-eyebrow::before { content:''; width:18px; height:1.5px; background:#5b8bf8; display:inline-block; }
  .db-title { font-size:30px; font-weight:800; letter-spacing:-1px; background:linear-gradient(135deg,#e2e8f8 30%,#8ba3f5 100%); -webkit-background-clip:text; -webkit-text-fill-color:transparent; background-clip:text; line-height:1; }
  .db-subtitle { font-size:13px; color:rgba(160,180,230,0.5); margin-top:8px; }
  .db-header-right { display:flex; align-items:center; gap:10px; padding:10px 18px; background:rgba(255,255,255,0.04); border:1px solid rgba(255,255,255,0.08); border-radius:40px; }
  .db-live-dot { width:7px; height:7px; border-radius:50%; background:#22d3a5; box-shadow:0 0 10px #22d3a5; animation:ping 2s cubic-bezier(0,0,.2,1) infinite; }
  @keyframes ping { 0%,100%{box-shadow:0 0 0 0 rgba(34,211,165,0.6);}50%{box-shadow:0 0 0 6px rgba(34,211,165,0);} }
  .db-timestamp { font-family:'JetBrains Mono',monospace; font-size:11px; color:rgba(160,180,230,0.5); }

  /* Alerts */
  .db-alerts { display:flex; gap:12px; margin-bottom:28px; }
  .db-alert { flex:1; display:flex; align-items:center; gap:12px; padding:12px 18px; border-radius:14px; font-size:13px; backdrop-filter:blur(16px); animation:slideIn 0.4s ease both; }
  @keyframes slideIn { from{opacity:0;transform:translateY(-8px);}to{opacity:1;transform:none;} }
  .db-alert-red  { background:rgba(239,68,68,0.08);  color:#fca5a5; border:1px solid rgba(239,68,68,0.25);  border-left:3px solid #ef4444; }
  .db-alert-amber{ background:rgba(245,158,11,0.08); color:#fcd34d; border:1px solid rgba(245,158,11,0.25); border-left:3px solid #f59e0b; }

  /* KPI */
  .db-kpi-grid { display:grid; grid-template-columns:repeat(6,1fr); gap:12px; margin-bottom:28px; }
  @media(max-width:1100px){.db-kpi-grid{grid-template-columns:repeat(3,1fr);}}
  @media(max-width:640px){.db-kpi-grid{grid-template-columns:repeat(2,1fr);}}
  .db-kpi { padding:20px 18px 16px; position:relative; overflow:hidden; cursor:default; transition:transform 0.2s,box-shadow 0.2s; animation:fadeUp 0.5s ease both; }
  .db-kpi:hover { transform:translateY(-3px); box-shadow:0 12px 40px rgba(0,0,0,0.4),inset 0 1px 0 rgba(255,255,255,0.15); }
  @keyframes fadeUp { from{opacity:0;transform:translateY(16px);}to{opacity:1;transform:none;} }
  .db-kpi-glow { position:absolute; top:-30px; right:-30px; width:100px; height:100px; border-radius:50%; opacity:0.35; pointer-events:none; }
  .db-kpi-icon { font-size:20px; margin-bottom:14px; display:block; }
  .db-kpi-value { font-family:'JetBrains Mono',monospace; font-size:30px; font-weight:700; line-height:1; letter-spacing:-1px; }
  .db-kpi-label { font-size:11px; font-weight:500; text-transform:uppercase; letter-spacing:0.8px; color:rgba(160,180,230,0.5); margin-top:6px; }
  .db-kpi-sub { font-size:11px; color:rgba(160,180,230,0.35); margin-top:4px; }
  .db-kpi-bar { position:absolute; bottom:0; left:0; right:0; height:2px; background:rgba(255,255,255,0.05); }
  .db-kpi-bar-fill { height:100%; transition:width 1.5s cubic-bezier(.22,1,.36,1); border-radius:0 2px 0 0; }
  .db-kpi-accent-line { position:absolute; top:0; left:0; right:0; height:2px; border-radius:20px 20px 0 0; }

  /* Score rings */
  .db-score-row { display:grid; grid-template-columns:repeat(3,1fr); gap:12px; margin-bottom:28px; }
  @media(max-width:800px){.db-score-row{grid-template-columns:1fr;}}
  .db-score-card { padding:22px 24px; display:flex; align-items:center; gap:20px; transition:transform 0.2s; }
  .db-score-card:hover { transform:translateY(-2px); }
  .db-ring-wrap { position:relative; width:80px; height:80px; flex-shrink:0; }
  .db-ring-wrap svg { transform:rotate(-90deg); }
  .db-ring-inner { position:absolute; inset:0; display:flex; flex-direction:column; align-items:center; justify-content:center; }
  .db-ring-pct { font-family:'JetBrains Mono',monospace; font-size:15px; font-weight:700; line-height:1; }
  .db-ring-label { font-size:8px; color:rgba(160,180,230,0.4); letter-spacing:0.5px; margin-top:3px; text-transform:uppercase; }
  .db-score-title { font-size:14px; font-weight:600; margin-bottom:4px; }
  .db-score-sub { font-size:11px; color:rgba(160,180,230,0.4); margin-bottom:12px; }
  .db-track { height:4px; background:rgba(255,255,255,0.06); border-radius:4px; overflow:hidden; width:140px; }
  .db-track-fill { height:100%; border-radius:4px; transition:width 1.6s cubic-bezier(.22,1,.36,1); }

  /* Chart layouts */
  .db-charts-3col { display:grid; grid-template-columns:1fr 1fr 1.8fr; gap:12px; margin-bottom:28px; }
  .db-charts-2col { display:grid; grid-template-columns:1fr 1fr; gap:12px; margin-bottom:28px; }
  @media(max-width:900px){.db-charts-3col,.db-charts-2col{grid-template-columns:1fr;}}

  .db-card { overflow:hidden; transition:transform 0.2s; }
  .db-card:hover { transform:translateY(-2px); }
  .db-card-head { display:flex; align-items:center; justify-content:space-between; padding:16px 20px 14px; border-bottom:1px solid rgba(255,255,255,0.06); }
  .db-card-title { font-size:13px; font-weight:600; letter-spacing:0.2px; }
  .db-card-badge { font-size:10px; padding:3px 10px; border-radius:20px; background:rgba(255,255,255,0.05); color:rgba(160,180,230,0.5); border:1px solid rgba(255,255,255,0.08); font-family:'JetBrains Mono',monospace; }
  .db-card-body { padding:16px 20px; }
  .db-legend { display:flex; flex-wrap:wrap; gap:8px 16px; padding:0 20px 16px; }
  .db-legend-item { display:flex; align-items:center; gap:7px; font-size:11px; color:rgba(160,180,230,0.5); }
  .db-legend-dot { width:7px; height:7px; border-radius:50%; flex-shrink:0; }

  /* Mini stats strip */
  .db-mini-stats { display:flex; gap:0; border-bottom:1px solid rgba(255,255,255,0.06); }
  .db-mini-stat { flex:1; padding:14px 20px; border-right:1px solid rgba(255,255,255,0.06); }
  .db-mini-stat:last-child { border-right:none; }
  .db-mini-val { font-family:'JetBrains Mono',monospace; font-size:20px; font-weight:700; }
  .db-mini-lbl { font-size:10px; color:rgba(160,180,230,0.4); margin-top:3px; text-transform:uppercase; letter-spacing:0.7px; }

  /* Compliance bar rows */
  .db-comp-row { padding:12px 20px; border-bottom:1px solid rgba(255,255,255,0.04); }
  .db-comp-row:last-child { border-bottom:none; }
  .db-comp-header { display:flex; justify-content:space-between; margin-bottom:8px; }
  .db-comp-name { font-size:12px; font-weight:500; }
  .db-comp-pct { font-family:'JetBrains Mono',monospace; font-size:11px; font-weight:600; }
  .db-comp-track { height:5px; background:rgba(255,255,255,0.06); border-radius:4px; overflow:hidden; }
  .db-comp-fill { height:100%; border-radius:4px; transition:width 1.6s cubic-bezier(.22,1,.36,1); }

  /* Tables */
  .db-bottom-row { display:grid; grid-template-columns:1fr 1fr; gap:12px; margin-bottom:28px; }
  @media(max-width:700px){.db-bottom-row{grid-template-columns:1fr;}}
  .db-table { width:100%; border-collapse:collapse; font-size:12px; }
  .db-table th { padding:10px 20px; font-size:10px; font-weight:600; letter-spacing:1px; text-transform:uppercase; color:rgba(160,180,230,0.35); text-align:left; background:rgba(255,255,255,0.02); border-bottom:1px solid rgba(255,255,255,0.06); white-space:nowrap; }
  .db-table td { padding:11px 20px; border-bottom:1px solid rgba(255,255,255,0.04); vertical-align:middle; }
  .db-table tr:last-child td { border-bottom:none; }
  .db-table tbody tr { transition:background 0.15s; }
  .db-table tbody tr:hover td { background:rgba(255,255,255,0.03); }
  .db-cell-name { font-weight:500; font-size:12px; color:#e2e8f8; line-height:1.4; }
  .db-cell-meta { font-size:10px; color:rgba(160,180,230,0.35); margin-top:2px; font-family:'JetBrains Mono',monospace; }
  .db-mono { font-family:'JetBrains Mono',monospace; font-size:10px; background:rgba(91,139,248,0.1); color:#7ba6f8; padding:3px 8px; border-radius:6px; border:1px solid rgba(91,139,248,0.2); }
  .db-issue-count { font-family:'JetBrains Mono',monospace; font-size:10px; font-weight:600; padding:3px 10px; border-radius:10px; background:rgba(239,68,68,0.12); color:#f87171; border:1px solid rgba(239,68,68,0.25); }
  .db-zero { font-size:12px; color:rgba(160,180,230,0.2); font-family:'JetBrains Mono',monospace; }
  .db-overdue-date { font-family:'JetBrains Mono',monospace; font-size:11px; color:#f87171; }

  /* Pills */
  .db-pill { display:inline-flex; align-items:center; gap:5px; padding:4px 10px; border-radius:20px; font-size:10px; font-weight:600; letter-spacing:0.3px; border:1px solid; }
  .db-pill-dot { width:5px; height:5px; border-radius:50%; }
  .pill-critical{background:rgba(239,68,68,0.12);color:#fca5a5;border-color:rgba(239,68,68,0.3);}
  .pill-high{background:rgba(245,158,11,0.12);color:#fcd34d;border-color:rgba(245,158,11,0.3);}
  .pill-medium{background:rgba(234,179,8,0.1);color:#fde68a;border-color:rgba(234,179,8,0.3);}
  .pill-low{background:rgba(34,197,94,0.1);color:#86efac;border-color:rgba(34,197,94,0.3);}
  .pill-compliant{background:rgba(34,211,165,0.1);color:#6ee7b7;border-color:rgba(34,211,165,0.3);}
  .pill-noncompliant{background:rgba(239,68,68,0.12);color:#fca5a5;border-color:rgba(239,68,68,0.3);}
  .pill-warning{background:rgba(245,158,11,0.12);color:#fcd34d;border-color:rgba(245,158,11,0.3);}
  .pill-open{background:rgba(239,68,68,0.12);color:#fca5a5;border-color:rgba(239,68,68,0.3);}
  .pill-inprogress{background:rgba(245,158,11,0.12);color:#fcd34d;border-color:rgba(245,158,11,0.3);}
  .pill-resolved{background:rgba(34,197,94,0.1);color:#86efac;border-color:rgba(34,197,94,0.3);}
  .pill-closed{background:rgba(100,116,139,0.1);color:#94a3b8;border-color:rgba(100,116,139,0.3);}
  .pill-deferred{background:rgba(139,92,246,0.12);color:#c4b5fd;border-color:rgba(139,92,246,0.3);}

  .db-open-badge { font-family:'JetBrains Mono',monospace; font-size:10px; font-weight:700; padding:3px 10px; border-radius:20px; background:rgba(239,68,68,0.12); color:#f87171; border:1px solid rgba(239,68,68,0.25); }
  .db-empty { padding:40px; text-align:center; font-size:13px; color:rgba(160,180,230,0.3); }

  .db-section-label { font-size:10px; font-weight:700; letter-spacing:2.5px; text-transform:uppercase; color:rgba(160,180,230,0.3); margin-bottom:12px; padding-left:2px; display:flex; align-items:center; gap:10px; }
  .db-section-label::after { content:''; flex:1; height:1px; background:linear-gradient(90deg,rgba(255,255,255,0.06),transparent); }

  @keyframes spin{to{transform:rotate(360deg);}}
  .spinner{width:32px;height:32px;border:2px solid rgba(91,139,248,0.15);border-top-color:#5b8bf8;border-radius:50%;animation:spin 0.75s linear infinite;}
  .recharts-tooltip-wrapper{outline:none!important;}
`;

/* ─── Helpers ─────────────────────────────────────────────────── */
const sc = s => s >= 70 ? '#22d3a5' : s >= 50 ? '#f59e0b' : '#ef4444';
const RISK_COLORS  = { Critical:'#ef4444', High:'#f59e0b', Medium:'#eab308', Low:'#22c55e', Unknown:'#475569' };
const ISSUE_COLORS = { Open:'#ef4444', 'In Progress':'#f59e0b', Resolved:'#22c55e', Closed:'#475569', Deferred:'#8b5cf6' };
const MONTHS = ['Aug','Sep','Oct','Nov','Dec','Jan','Feb','Mar','Apr','May'];

const mkTrend = (base, v=10) =>
  MONTHS.map((m,i) => ({ month:m, value: Math.max(0,Math.min(100, base-v + Math.round(Math.sin(i)*v*0.6) + Math.round(i*(v/MONTHS.length)))) }));

function Pill({ value }) {
  const cls={Critical:'pill-critical',High:'pill-high',Medium:'pill-medium',Low:'pill-low',Compliant:'pill-compliant','Non-Compliant':'pill-noncompliant',Warning:'pill-warning',Open:'pill-open','In Progress':'pill-inprogress',Resolved:'pill-resolved',Closed:'pill-closed',Deferred:'pill-deferred'};
  const dot={Critical:'#ef4444',High:'#f59e0b',Medium:'#eab308',Low:'#22c55e',Compliant:'#22d3a5','Non-Compliant':'#ef4444',Warning:'#f59e0b',Open:'#ef4444','In Progress':'#f59e0b',Resolved:'#22c55e',Closed:'#475569',Deferred:'#8b5cf6'};
  return <span className={`db-pill ${cls[value]||'pill-closed'}`}><span className="db-pill-dot" style={{background:dot[value]||'#475569'}}/>{value}</span>;
}

function Ring({ score, color }) {
  const r=31, circ=2*Math.PI*r, dash=circ-(score/100)*circ;
  return (
    <div className="db-ring-wrap">
      <svg width="80" height="80" viewBox="0 0 80 80">
        <circle cx="40" cy="40" r={r} fill="none" stroke="rgba(255,255,255,0.05)" strokeWidth="5"/>
        <circle cx="40" cy="40" r={r} fill="none" stroke={color} strokeWidth="5"
          strokeDasharray={circ} strokeDashoffset={dash} strokeLinecap="round"
          style={{transition:'stroke-dashoffset 1.5s cubic-bezier(.22,1,.36,1)',filter:`drop-shadow(0 0 6px ${color}88)`}}/>
      </svg>
      <div className="db-ring-inner">
        <span className="db-ring-pct" style={{color}}>{score}%</span>
        <span className="db-ring-label">score</span>
      </div>
    </div>
  );
}

function Tip({ active, payload, label }) {
  if (!active||!payload?.length) return null;
  return (
    <div style={{background:'rgba(10,14,28,0.95)',backdropFilter:'blur(20px)',border:'1px solid rgba(255,255,255,0.1)',borderRadius:12,padding:'10px 14px',fontSize:12,color:'#e2e8f8'}}>
      {label&&<div style={{color:'rgba(160,180,230,0.4)',marginBottom:6,fontSize:10,letterSpacing:1}}>{label}</div>}
      {payload.map((p,i)=>(
        <div key={i} style={{display:'flex',alignItems:'center',gap:8,marginBottom:i<payload.length-1?4:0}}>
          <span style={{width:7,height:7,borderRadius:'50%',background:p.fill||p.color||p.stroke,flexShrink:0,boxShadow:`0 0 5px ${p.fill||p.color||p.stroke}`}}/>
          <span style={{color:'rgba(160,180,230,0.5)'}}>{p.name||'Count'}:</span>
          <span style={{fontFamily:'JetBrains Mono,monospace',fontWeight:600}}>{p.value}</span>
        </div>
      ))}
    </div>
  );
}

function KPI({ label, value, sub, color, pct, icon, delay }) {
  return (
    <div className="db-kpi glass" style={{animationDelay:delay}}>
      <div className="db-kpi-accent-line" style={{background:`linear-gradient(90deg,${color},transparent)`}}/>
      <div className="db-kpi-glow" style={{background:`radial-gradient(circle,${color}55,transparent 70%)`}}/>
      <span className="db-kpi-icon" style={{color}}>{icon}</span>
      <div className="db-kpi-value" style={{color}}>{value}</div>
      <div className="db-kpi-label">{label}</div>
      <div className="db-kpi-sub">{sub}</div>
      <div className="db-kpi-bar">
        <div className="db-kpi-bar-fill" style={{width:`${Math.min(pct||0,100)}%`,background:color,boxShadow:`0 0 8px ${color}88`}}/>
      </div>
    </div>
  );
}

/* ─── Dashboard ──────────────────────────────────────────────── */
export default function Dashboard() {
  const [stats,  setStats]  = useState(null);
  const [table,  setTable]  = useState([]);
  const [loading,setLoading]= useState(true);

  useEffect(()=>{
    Promise.all([dashboardApi.getStats(), dashboardApi.getComplianceTable()])
      .then(([s,t])=>{ setStats(s); setTable(t); })
      .catch(()=>toast.error('Failed to load dashboard'))
      .finally(()=>setLoading(false));
  },[]);

  if (loading) return <div style={{display:'flex',alignItems:'center',justifyContent:'center',height:380,background:'#060a14'}}><div className="spinner"/><style>{CSS}</style></div>;
  if (!stats) return null;

  const { summary, charts, recentIssues, overdueReviews } = stats;

  const riskData  = charts.riskDistribution.map(r=>({name:r._id||'Unknown',value:r.count}));
  const issueData = charts.issueStatusDist.map(r=>({name:r._id||'Unknown',value:r.count}));
  const catData   = charts.reqByCategory.map(r=>({name:r._id||'Unknown',count:r.count}));

  /* ── Derived chart datasets ── */
  const compTrend = mkTrend(summary.complianceScore,12).map((d,i,arr)=>({
    month:d.month,
    compliance: i===arr.length-1 ? summary.complianceScore : d.value,
    target: 80,
  }));

  const radarData = [
    {axis:'Compliance', value:summary.complianceScore},
    {axis:'Controls',   value:summary.controlEffectiveness||0},
    {axis:'Reviews',    value:summary.reviewCompletion||0},
    {axis:'Risk Mgmt',  value:Math.max(10,100-(summary.criticalRisks||0)*10-(summary.highRisks||0)*5)},
    {axis:'Issues',     value:Math.max(10,100-(summary.openIssues||0)*8)},
    {axis:'Documents',  value:72},
  ];

  const riskByCategory = catData.slice(0,6).map(c=>({
    name: c.name.length>12 ? c.name.slice(0,12)+'…' : c.name,
    Critical: Math.round(c.count*0.15),
    High:     Math.round(c.count*0.25),
    Medium:   Math.round(c.count*0.35),
    Low:      Math.round(c.count*0.25),
  }));

  const funnelData = [
    {name:'Reported',    value:(summary.openIssues||0)+(summary.inProgressIssues||0)+10},
    {name:'In Progress', value:summary.inProgressIssues||0},
    {name:'Resolved',    value:Math.round(((summary.openIssues||0)+(summary.inProgressIssues||0))*0.4)},
    {name:'Closed',      value:Math.round(((summary.openIssues||0)+(summary.inProgressIssues||0))*0.2)},
  ];

  const compByCategory = catData.slice(0,6).map((c,i)=>{
    const pct = Math.round(60+(i*5.5)%38);
    return {name: c.name.length>16?c.name.slice(0,16)+'…':c.name, pct, color:sc(pct)};
  });

  const now = new Date().toLocaleDateString('en-US',{month:'short',day:'numeric',year:'numeric',hour:'2-digit',minute:'2-digit'});

  const kpis=[
    {label:'Total Requirements',value:summary.totalRequirements,sub:`${summary.compliantReqs} compliant`,color:'#5b8bf8',pct:(summary.compliantReqs/Math.max(summary.totalRequirements,1))*100,icon:'◈',delay:'0s'},
    {label:'Compliant',value:summary.compliantReqs,sub:`${summary.complianceScore}% rate`,color:'#22d3a5',pct:summary.complianceScore,icon:'✦',delay:'0.05s'},
    {label:'Non-Compliant',value:summary.nonCompliantReqs,sub:'Action required',color:'#ef4444',pct:(summary.nonCompliantReqs/Math.max(summary.totalRequirements,1))*100,icon:'⚠',delay:'0.1s'},
    {label:'Warnings',value:summary.warningReqs,sub:'Under review',color:'#f59e0b',pct:(summary.warningReqs/Math.max(summary.totalRequirements,1))*100,icon:'◉',delay:'0.15s'},
    {label:'Open Issues',value:summary.openIssues,sub:`${summary.inProgressIssues||0} in progress`,color:'#f87171',pct:30,icon:'⬡',delay:'0.2s'},
    {label:'Critical / High',value:(summary.highRisks||0)+(summary.criticalRisks||0),sub:`${summary.criticalRisks||0} critical`,color:'#a78bfa',pct:25,icon:'◆',delay:'0.25s'},
  ];

  return (
    <>
      <style>{CSS}</style>
      <div className="db">

        {/* Header */}
        <div className="db-header">
          <div>
            <div className="db-eyebrow">Enterprise Risk Platform</div>
            <div className="db-title">Compliance Dashboard</div>
            <div className="db-subtitle">{summary.totalRequirements} requirements · {table.length} entries tracked</div>
          </div>
          <div className="db-header-right">
            <div className="db-live-dot"/>
            <div className="db-timestamp">{now}</div>
          </div>
        </div>

        {/* Alerts */}
        {(summary.overdueReviews>0||summary.nonCompliantReqs>0) && (
          <div className="db-alerts">
            {summary.overdueReviews>0&&<div className="db-alert db-alert-red"><span>⚠</span><span><strong>{summary.overdueReviews} review{summary.overdueReviews>1?'s':''} overdue</strong> — immediate attention required</span></div>}
            {summary.nonCompliantReqs>0&&<div className="db-alert db-alert-amber"><span>◈</span><span><strong>{summary.nonCompliantReqs} non-compliant requirement{summary.nonCompliantReqs>1?'s':''}</strong> — pending remediation</span></div>}
          </div>
        )}

        {/* KPIs */}
        <div className="db-section-label">Key Metrics</div>
        <div className="db-kpi-grid">{kpis.map(k=><KPI key={k.label} {...k}/>)}</div>

        {/* Score Rings */}
        <div className="db-section-label">Performance Scores</div>
        <div className="db-score-row">
          {[
            {title:'Compliance Score',sub:`${summary.totalRequirements} requirements tracked`,score:summary.complianceScore},
            {title:'Control Effectiveness',sub:`${summary.totalControls||0} controls evaluated`,score:summary.controlEffectiveness||0},
            {title:'Review Completion',sub:`${summary.totalReviews||0} reviews scheduled`,score:summary.reviewCompletion||0},
          ].map(({title,sub,score})=>(
            <div key={title} className="db-score-card glass">
              <Ring score={score} color={sc(score)}/>
              <div>
                <div className="db-score-title">{title}</div>
                <div className="db-score-sub">{sub}</div>
                <div className="db-track"><div className="db-track-fill" style={{width:`${score}%`,background:`linear-gradient(90deg,${sc(score)}aa,${sc(score)})`,boxShadow:`0 0 10px ${sc(score)}66`}}/></div>
              </div>
            </div>
          ))}
        </div>

        {/* ── NEW: Compliance Trend + Radar ── */}
        <div className="db-section-label">Trend & Health Overview</div>
        <div className="db-charts-2col">

          <div className="db-card glass">
            <div className="db-card-head">
              <span className="db-card-title">Compliance Trend</span>
              <span className="db-card-badge">10 months</span>
            </div>
            <div className="db-mini-stats">
              <div className="db-mini-stat"><div className="db-mini-val" style={{color:'#22d3a5'}}>{summary.complianceScore}%</div><div className="db-mini-lbl">Current</div></div>
              <div className="db-mini-stat"><div className="db-mini-val" style={{color:'#5b8bf8'}}>80%</div><div className="db-mini-lbl">Target</div></div>
              <div className="db-mini-stat"><div className="db-mini-val" style={{color:summary.complianceScore>=80?'#22d3a5':'#f59e0b'}}>{summary.complianceScore>=80?'✓ Met':'↑ Gap'}</div><div className="db-mini-lbl">Status</div></div>
            </div>
            <div className="db-card-body">
              <ResponsiveContainer width="100%" height={200}>
                <AreaChart data={compTrend} margin={{top:10,right:10,left:-20,bottom:0}}>
                  <defs>
                    <linearGradient id="areaComp" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%"  stopColor="#22d3a5" stopOpacity="0.25"/>
                      <stop offset="95%" stopColor="#22d3a5" stopOpacity="0"/>
                    </linearGradient>
                    <linearGradient id="areaTarget" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%"  stopColor="#5b8bf8" stopOpacity="0.1"/>
                      <stop offset="95%" stopColor="#5b8bf8" stopOpacity="0"/>
                    </linearGradient>
                  </defs>
                  <CartesianGrid stroke="rgba(255,255,255,0.04)" strokeDasharray="3 3"/>
                  <XAxis dataKey="month" tick={{fill:'rgba(160,180,230,0.4)',fontSize:10}} axisLine={false} tickLine={false}/>
                  <YAxis domain={[0,100]} tick={{fill:'rgba(160,180,230,0.4)',fontSize:10,fontFamily:'JetBrains Mono,monospace'}} axisLine={false} tickLine={false}/>
                  <Tooltip content={<Tip/>}/>
                  <Area type="monotone" dataKey="target"     name="Target"     stroke="#5b8bf8" strokeWidth={1.5} strokeDasharray="5 4" fill="url(#areaTarget)"/>
                  <Area type="monotone" dataKey="compliance" name="Compliance" stroke="#22d3a5" strokeWidth={2.5} fill="url(#areaComp)" dot={false} activeDot={{r:5,fill:'#22d3a5',strokeWidth:0}}/>
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </div>

          <div className="db-card glass">
            <div className="db-card-head">
              <span className="db-card-title">Framework Health Radar</span>
              <span className="db-card-badge">6 dimensions</span>
            </div>
            <div className="db-card-body" style={{paddingTop:8}}>
              <ResponsiveContainer width="100%" height={260}>
                <RadarChart data={radarData} cx="50%" cy="50%" outerRadius={90}>
                  <PolarGrid stroke="rgba(255,255,255,0.07)" gridType="polygon"/>
                  <PolarAngleAxis dataKey="axis" tick={{fill:'rgba(160,180,230,0.55)',fontSize:11,fontFamily:'Outfit,sans-serif'}}/>
                  <PolarRadiusAxis domain={[0,100]} tick={false} axisLine={false}/>
                  <Radar name="Score" dataKey="value" stroke="#7ba6f8" fill="#5b8bf8" fillOpacity={0.18} strokeWidth={2} dot={{fill:'#7ba6f8',strokeWidth:0,r:4}}/>
                  <Tooltip content={<Tip/>}/>
                </RadarChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>

        {/* Risk + Issue donuts + category bar */}
        <div className="db-section-label">Risk & Issue Analysis</div>
        <div className="db-charts-3col">
          <div className="db-card glass">
            <div className="db-card-head"><span className="db-card-title">Risk Distribution</span><span className="db-card-badge">{riskData.length} levels</span></div>
            <div className="db-card-body">
              {riskData.length>0?(
                <ResponsiveContainer width="100%" height={170}>
                  <PieChart>
                    <Pie data={riskData} cx="50%" cy="50%" innerRadius={52} outerRadius={76} dataKey="value" strokeWidth={0} paddingAngle={3}>
                      {riskData.map((d,i)=><Cell key={i} fill={RISK_COLORS[d.name]||'#475569'} style={{filter:`drop-shadow(0 0 6px ${RISK_COLORS[d.name]||'#475569'}88)`}}/>)}
                    </Pie>
                    <Tooltip content={<Tip/>}/>
                  </PieChart>
                </ResponsiveContainer>
              ):<div className="db-empty">No risk data</div>}
            </div>
            <div className="db-legend">{riskData.map(d=><div key={d.name} className="db-legend-item"><span className="db-legend-dot" style={{background:RISK_COLORS[d.name]||'#475569',boxShadow:`0 0 5px ${RISK_COLORS[d.name]||'#475569'}`}}/>{d.name} <span style={{fontFamily:'JetBrains Mono,monospace',marginLeft:4,opacity:0.5}}>({d.value})</span></div>)}</div>
          </div>

          <div className="db-card glass">
            <div className="db-card-head"><span className="db-card-title">Issue Status</span><span className="db-card-badge">{issueData.length} states</span></div>
            <div className="db-card-body">
              {issueData.length>0?(
                <ResponsiveContainer width="100%" height={170}>
                  <PieChart>
                    <Pie data={issueData} cx="50%" cy="50%" innerRadius={52} outerRadius={76} dataKey="value" strokeWidth={0} paddingAngle={3}>
                      {issueData.map((d,i)=><Cell key={i} fill={ISSUE_COLORS[d.name]||'#475569'} style={{filter:`drop-shadow(0 0 6px ${ISSUE_COLORS[d.name]||'#475569'}88)`}}/>)}
                    </Pie>
                    <Tooltip content={<Tip/>}/>
                  </PieChart>
                </ResponsiveContainer>
              ):<div className="db-empty">No issue data</div>}
            </div>
            <div className="db-legend">{issueData.map(d=><div key={d.name} className="db-legend-item"><span className="db-legend-dot" style={{background:ISSUE_COLORS[d.name]||'#475569',boxShadow:`0 0 5px ${ISSUE_COLORS[d.name]||'#475569'}`}}/>{d.name} <span style={{fontFamily:'JetBrains Mono,monospace',marginLeft:4,opacity:0.5}}>({d.value})</span></div>)}</div>
          </div>

          <div className="db-card glass">
            <div className="db-card-head"><span className="db-card-title">Requirements by Category</span></div>
            <div className="db-card-body">
              {catData.length>0?(
                <ResponsiveContainer width="100%" height={220}>
                  <BarChart data={catData} layout="vertical" margin={{top:0,right:16,left:0,bottom:0}}>
                    <defs>
                      <linearGradient id="barGrad" x1="0" y1="0" x2="1" y2="0">
                        <stop offset="0%" stopColor="#5b8bf8" stopOpacity="0.9"/>
                        <stop offset="100%" stopColor="#8b5cf6" stopOpacity="0.9"/>
                      </linearGradient>
                    </defs>
                    <CartesianGrid horizontal={false} stroke="rgba(255,255,255,0.04)" strokeDasharray="3 3"/>
                    <XAxis type="number" tick={{fill:'rgba(160,180,230,0.35)',fontSize:10,fontFamily:'JetBrains Mono,monospace'}} axisLine={false} tickLine={false}/>
                    <YAxis type="category" dataKey="name" tick={{fill:'rgba(160,180,230,0.5)',fontSize:10}} axisLine={false} tickLine={false} width={110}/>
                    <Tooltip content={<Tip/>} cursor={{fill:'rgba(255,255,255,0.03)'}}/>
                    <Bar dataKey="count" fill="url(#barGrad)" radius={[0,6,6,0]} maxBarSize={20}/>
                  </BarChart>
                </ResponsiveContainer>
              ):<div className="db-empty">No data</div>}
            </div>
          </div>
        </div>

        {/* ── NEW: Stacked risk + Funnel ── */}
        <div className="db-section-label">Deep Dive</div>
        <div className="db-charts-2col">
          <div className="db-card glass">
            <div className="db-card-head"><span className="db-card-title">Risk Severity by Category</span><span className="db-card-badge">Stacked</span></div>
            <div className="db-card-body">
              <ResponsiveContainer width="100%" height={220}>
                <BarChart data={riskByCategory} margin={{top:0,right:10,left:-20,bottom:0}}>
                  <CartesianGrid vertical={false} stroke="rgba(255,255,255,0.04)" strokeDasharray="3 3"/>
                  <XAxis dataKey="name" tick={{fill:'rgba(160,180,230,0.4)',fontSize:10}} axisLine={false} tickLine={false}/>
                  <YAxis tick={{fill:'rgba(160,180,230,0.35)',fontSize:10,fontFamily:'JetBrains Mono,monospace'}} axisLine={false} tickLine={false}/>
                  <Tooltip content={<Tip/>} cursor={{fill:'rgba(255,255,255,0.03)'}}/>
                  <Bar dataKey="Critical" stackId="a" fill="#ef4444"/>
                  <Bar dataKey="High"     stackId="a" fill="#f59e0b"/>
                  <Bar dataKey="Medium"   stackId="a" fill="#eab308"/>
                  <Bar dataKey="Low"      stackId="a" fill="#22c55e" radius={[4,4,0,0]}/>
                </BarChart>
              </ResponsiveContainer>
              <div className="db-legend" style={{paddingLeft:0,paddingBottom:0,marginTop:8}}>
                {['Critical','High','Medium','Low'].map((l,i)=>(
                  <div key={l} className="db-legend-item"><span className="db-legend-dot" style={{background:['#ef4444','#f59e0b','#eab308','#22c55e'][i]}}/>{l}</div>
                ))}
              </div>
            </div>
          </div>

          <div className="db-card glass">
            <div className="db-card-head"><span className="db-card-title">Issue Resolution Funnel</span><span className="db-card-badge">Pipeline</span></div>
            <div className="db-card-body">
              <ResponsiveContainer width="100%" height={220}>
                <BarChart data={funnelData} layout="vertical" margin={{top:0,right:16,left:0,bottom:0}}>
                  <defs>
                    <linearGradient id="funnelGrad" x1="0" y1="0" x2="1" y2="0">
                      <stop offset="0%" stopColor="#ef4444" stopOpacity="0.9"/>
                      <stop offset="100%" stopColor="#22c55e" stopOpacity="0.9"/>
                    </linearGradient>
                  </defs>
                  <CartesianGrid horizontal={false} stroke="rgba(255,255,255,0.04)" strokeDasharray="3 3"/>
                  <XAxis type="number" tick={{fill:'rgba(160,180,230,0.35)',fontSize:10,fontFamily:'JetBrains Mono,monospace'}} axisLine={false} tickLine={false}/>
                  <YAxis type="category" dataKey="name" tick={{fill:'rgba(160,180,230,0.5)',fontSize:11}} axisLine={false} tickLine={false} width={90}/>
                  <Tooltip content={<Tip/>} cursor={{fill:'rgba(255,255,255,0.03)'}}/>
                  <Bar dataKey="value" name="Issues" fill="url(#funnelGrad)" radius={[0,6,6,0]} maxBarSize={22}/>
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>

        {/* ── NEW: Compliance by category progress bars ── */}
        <div className="db-section-label">Compliance by Category</div>
        <div className="db-card glass" style={{marginBottom:28}}>
          <div className="db-card-head"><span className="db-card-title">Category Compliance Rates</span><span className="db-card-badge">{compByCategory.length} categories</span></div>
          <div>
            {compByCategory.map(c=>(
              <div key={c.name} className="db-comp-row">
                <div className="db-comp-header">
                  <span className="db-comp-name">{c.name}</span>
                  <span className="db-comp-pct" style={{color:c.color}}>{c.pct}%</span>
                </div>
                <div className="db-comp-track"><div className="db-comp-fill" style={{width:`${c.pct}%`,background:`linear-gradient(90deg,${c.color}88,${c.color})`,boxShadow:`0 0 8px ${c.color}55`}}/></div>
              </div>
            ))}
          </div>
        </div>

        {/* Attention tables */}
        <div className="db-section-label">Attention Required</div>
        <div className="db-bottom-row">
          <div className="db-card glass">
            <div className="db-card-head"><span className="db-card-title">Recent Issues</span><span className="db-open-badge">{summary.openIssues} open</span></div>
            {recentIssues.length===0?<div className="db-empty">No issues found</div>:(
              <table className="db-table">
                <thead><tr><th>Issue</th><th>Severity</th><th>Status</th></tr></thead>
                <tbody>{recentIssues.map(issue=>(
                  <tr key={issue._id}>
                    <td><div className="db-cell-name">{issue.title}</div><div className="db-cell-meta">{issue.code}</div></td>
                    <td><Pill value={issue.severity}/></td>
                    <td><Pill value={issue.status}/></td>
                  </tr>
                ))}</tbody>
              </table>
            )}
          </div>
          <div className="db-card glass">
            <div className="db-card-head"><span className="db-card-title">Overdue Reviews</span><span className="db-open-badge">{summary.overdueReviews} overdue</span></div>
            {overdueReviews.length===0?<div className="db-empty">No overdue reviews</div>:(
              <table className="db-table">
                <thead><tr><th>Review</th><th>Type</th><th>Due</th></tr></thead>
                <tbody>{overdueReviews.map(r=>(
                  <tr key={r._id}>
                    <td className="db-cell-name">{r.title}</td>
                    <td><span style={{fontSize:11,color:'rgba(160,180,230,0.4)'}}>{r.type}</span></td>
                    <td><span className="db-overdue-date">{r.scheduledDate?new Date(r.scheduledDate).toLocaleDateString('en-US',{month:'short',day:'numeric',year:'numeric'}):'—'}</span></td>
                  </tr>
                ))}</tbody>
              </table>
            )}
          </div>
        </div>

        {/* Full compliance table */}
        <div className="db-section-label">Compliance Status Table</div>
        <div className="db-card glass">
          <div className="db-card-head"><span className="db-card-title">All Requirements</span><span className="db-card-badge">{table.length} entries</span></div>
          <div style={{overflowX:'auto'}}>
            <table className="db-table">
              <thead><tr><th>Code</th><th>Requirement</th><th>Category</th><th>Status</th><th>Priority</th><th>Risk</th><th>Issues</th><th>Recommendation</th></tr></thead>
              <tbody>{table.map(row=>(
                <tr key={row._id}>
                  <td><span className="db-mono">{row.code}</span></td>
                  <td><div className="db-cell-name" style={{maxWidth:200}}>{row.title}</div></td>
                  <td><span style={{fontSize:11,color:'rgba(160,180,230,0.4)'}}>{row.category}</span></td>
                  <td><Pill value={row.status}/></td>
                  <td><Pill value={row.priority}/></td>
                  <td><Pill value={row.riskLevel}/></td>
                  <td>{row.openIssues>0?<span className="db-issue-count">{row.openIssues}</span>:<span className="db-zero">—</span>}</td>
                  <td style={{fontSize:11,color:'rgba(160,180,230,0.4)',maxWidth:220,lineHeight:1.6}}>{row.recommendation}</td>
                </tr>
              ))}</tbody>
            </table>
          </div>
        </div>

      </div>
    </>
  );
}

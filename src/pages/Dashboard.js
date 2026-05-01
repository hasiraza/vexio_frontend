import React, { useState, useEffect } from 'react';
import {
  PieChart, Pie, Cell, BarChart, Bar, XAxis, YAxis,
  CartesianGrid, Tooltip, ResponsiveContainer,
} from 'recharts';
import { dashboardApi } from '../utils/api';
import StatusBadge from '../components/StatusBadge';
import toast from 'react-hot-toast';

/* ─── Design tokens ────────────────────────────────────────────────────────── */
const T = {
  bg:        '#0A0C10',
  surface:   '#0F1117',
  surfaceHi: '#151820',
  border:    '#1E2330',
  borderHi:  '#2A3045',
  accent:    '#3B7EF6',
  accentDim: '#1D3D78',
  text:      '#E8EAF0',
  muted:     '#5A6075',
  dim:       '#3A3F52',

  red:    '#E84B4B',
  redBg:  '#1A0F0F',
  amber:  '#F5A623',
  amberBg:'#1A1400',
  green:  '#34C87A',
  greenBg:'#0A1A11',
  purple: '#9B74F2',
  purpleBg:'#130F1F',
  blue:   '#3B7EF6',
  blueBg: '#0A1020',
};

const RISK_COLORS  = { Critical: T.red, High: T.amber, Medium: '#F5C842', Low: T.green, Unknown: T.muted };
const ISSUE_COLORS = { Open: T.red, 'In Progress': T.amber, Resolved: T.green, Closed: T.muted, Deferred: T.purple };

/* ─── CSS ──────────────────────────────────────────────────────────────────── */
const CSS = `
  @import url('https://fonts.googleapis.com/css2?family=DM+Mono:wght@400;500&family=Sora:wght@300;400;500;600&display=swap');

  .db {
    --bg: ${T.bg};
    --surface: ${T.surface};
    --surface-hi: ${T.surfaceHi};
    --border: ${T.border};
    --border-hi: ${T.borderHi};
    --accent: ${T.accent};
    --text: ${T.text};
    --muted: ${T.muted};
    --dim: ${T.dim};
    --red: ${T.red};
    --amber: ${T.amber};
    --green: ${T.green};
    --purple: ${T.purple};
    --blue: ${T.blue};
    background: var(--bg);
    color: var(--text);
    font-family: 'Sora', sans-serif;
    min-height: 100vh;
    padding: 28px 32px 48px;
  }

  /* ── Header ── */
  .db-header {
    display: flex;
    align-items: flex-start;
    justify-content: space-between;
    margin-bottom: 32px;
  }
  .db-header-left {}
  .db-eyebrow {
    font-size: 10px;
    font-weight: 500;
    letter-spacing: 2.5px;
    text-transform: uppercase;
    color: var(--accent);
    margin-bottom: 6px;
  }
  .db-title {
    font-size: 24px;
    font-weight: 600;
    letter-spacing: -0.5px;
    color: var(--text);
    line-height: 1;
  }
  .db-subtitle {
    font-size: 13px;
    color: var(--muted);
    margin-top: 6px;
  }
  .db-header-right {
    display: flex;
    align-items: center;
    gap: 10px;
  }
  .db-live-dot {
    width: 6px;
    height: 6px;
    border-radius: 50%;
    background: var(--green);
    box-shadow: 0 0 8px ${T.green}88;
    animation: pulse 2s infinite;
  }
  @keyframes pulse {
    0%, 100% { opacity: 1; transform: scale(1); }
    50% { opacity: 0.5; transform: scale(0.85); }
  }
  .db-timestamp {
    font-family: 'DM Mono', monospace;
    font-size: 11px;
    color: var(--muted);
  }

  /* ── Alerts ── */
  .db-alerts { display: flex; gap: 10px; margin-bottom: 28px; }
  .db-alert {
    flex: 1;
    display: flex;
    align-items: center;
    gap: 10px;
    padding: 10px 14px;
    border-radius: 8px;
    font-size: 12px;
    font-weight: 400;
    border-left: 3px solid;
  }
  .db-alert-icon { font-size: 14px; flex-shrink: 0; }
  .db-alert-red  { background: ${T.redBg}; border-color: var(--red); color: #F5BABA; }
  .db-alert-amber{ background: ${T.amberBg}; border-color: var(--amber); color: #F5D9A0; }

  /* ── KPI grid ── */
  .db-kpi-grid {
    display: grid;
    grid-template-columns: repeat(6, 1fr);
    gap: 10px;
    margin-bottom: 20px;
  }
  @media(max-width:1100px) { .db-kpi-grid { grid-template-columns: repeat(3,1fr); } }
  @media(max-width:640px)  { .db-kpi-grid { grid-template-columns: repeat(2,1fr); } }

  .db-kpi {
    background: var(--surface);
    border: 0.5px solid var(--border);
    border-radius: 10px;
    padding: 16px;
    position: relative;
    overflow: hidden;
    transition: border-color 0.2s;
  }
  .db-kpi:hover { border-color: var(--border-hi); }
  .db-kpi::before {
    content: '';
    position: absolute;
    top: 0; left: 0; right: 0;
    height: 2px;
    border-radius: 10px 10px 0 0;
  }
  .db-kpi.accent-blue::before  { background: var(--blue); }
  .db-kpi.accent-green::before { background: var(--green); }
  .db-kpi.accent-red::before   { background: var(--red); }
  .db-kpi.accent-amber::before { background: var(--amber); }
  .db-kpi.accent-purple::before{ background: var(--purple); }

  .db-kpi-label {
    font-size: 10px;
    font-weight: 500;
    text-transform: uppercase;
    letter-spacing: 1px;
    color: var(--muted);
    margin-bottom: 10px;
  }
  .db-kpi-value {
    font-size: 28px;
    font-weight: 600;
    line-height: 1;
    letter-spacing: -1px;
    font-family: 'DM Mono', monospace;
  }
  .db-kpi-sub {
    font-size: 11px;
    color: var(--muted);
    margin-top: 6px;
  }
  .db-kpi-bar {
    position: absolute;
    bottom: 0; left: 0; right: 0;
    height: 2px;
    background: var(--border);
  }
  .db-kpi-bar-fill {
    height: 100%;
    border-radius: 0 2px 0 0;
    transition: width 1.2s cubic-bezier(.22,1,.36,1);
  }

  /* ── Score cards ── */
  .db-score-row {
    display: grid;
    grid-template-columns: repeat(3,1fr);
    gap: 10px;
    margin-bottom: 20px;
  }
  @media(max-width:800px) { .db-score-row { grid-template-columns: 1fr; } }

  .db-score-card {
    background: var(--surface);
    border: 0.5px solid var(--border);
    border-radius: 10px;
    padding: 18px 20px;
    display: flex;
    align-items: center;
    gap: 18px;
    transition: border-color 0.2s;
  }
  .db-score-card:hover { border-color: var(--border-hi); }

  .db-ring-wrap {
    position: relative;
    width: 72px;
    height: 72px;
    flex-shrink: 0;
  }
  .db-ring-wrap svg { transform: rotate(-90deg); }
  .db-ring-inner {
    position: absolute;
    inset: 0;
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
  }
  .db-ring-pct {
    font-family: 'DM Mono', monospace;
    font-size: 14px;
    font-weight: 500;
    line-height: 1;
  }
  .db-ring-label {
    font-size: 9px;
    color: var(--muted);
    letter-spacing: 0.5px;
    margin-top: 2px;
  }

  .db-score-info {}
  .db-score-title {
    font-size: 13px;
    font-weight: 500;
    margin-bottom: 4px;
  }
  .db-score-sub {
    font-size: 11px;
    color: var(--muted);
    margin-bottom: 10px;
  }
  .db-track {
    height: 3px;
    background: var(--border);
    border-radius: 2px;
    width: 130px;
    overflow: hidden;
  }
  .db-track-fill {
    height: 100%;
    border-radius: 2px;
    transition: width 1.4s cubic-bezier(.22,1,.36,1);
  }

  /* ── Charts ── */
  .db-charts-row {
    display: grid;
    grid-template-columns: 1fr 1fr 1.6fr;
    gap: 10px;
    margin-bottom: 20px;
  }
  @media(max-width:900px) { .db-charts-row { grid-template-columns: 1fr; } }

  .db-card {
    background: var(--surface);
    border: 0.5px solid var(--border);
    border-radius: 10px;
    overflow: hidden;
    transition: border-color 0.2s;
  }
  .db-card:hover { border-color: var(--border-hi); }

  .db-card-head {
    display: flex;
    align-items: center;
    justify-content: space-between;
    padding: 14px 16px;
    border-bottom: 0.5px solid var(--border);
  }
  .db-card-title {
    font-size: 12px;
    font-weight: 500;
    letter-spacing: 0.2px;
  }
  .db-count-pill {
    font-family: 'DM Mono', monospace;
    font-size: 10px;
    padding: 2px 8px;
    border-radius: 20px;
    background: var(--surface-hi);
    color: var(--muted);
    border: 0.5px solid var(--border);
  }
  .db-card-body { padding: 16px; }

  .db-legend {
    display: flex;
    flex-wrap: wrap;
    gap: 8px 14px;
    padding: 0 16px 14px;
  }
  .db-legend-item {
    display: flex;
    align-items: center;
    gap: 6px;
    font-size: 10px;
    color: var(--muted);
  }
  .db-legend-dot {
    width: 6px;
    height: 6px;
    border-radius: 50%;
    flex-shrink: 0;
  }

  /* ── Tables ── */
  .db-bottom-row {
    display: grid;
    grid-template-columns: 1fr 1fr;
    gap: 10px;
    margin-bottom: 20px;
  }
  @media(max-width:700px) { .db-bottom-row { grid-template-columns: 1fr; } }

  .db-table { width: 100%; border-collapse: collapse; font-size: 12px; }
  .db-table th {
    padding: 9px 16px;
    font-size: 10px;
    font-weight: 500;
    letter-spacing: 0.8px;
    text-transform: uppercase;
    color: var(--muted);
    text-align: left;
    background: var(--surface-hi);
    border-bottom: 0.5px solid var(--border);
    white-space: nowrap;
  }
  .db-table td {
    padding: 10px 16px;
    border-bottom: 0.5px solid var(--border);
    vertical-align: middle;
  }
  .db-table tr:last-child td { border-bottom: none; }
  .db-table tbody tr { transition: background 0.15s; }
  .db-table tbody tr:hover td { background: var(--surface-hi); }

  .db-cell-name { font-weight: 500; font-size: 12px; color: var(--text); line-height: 1.4; }
  .db-cell-meta { font-size: 10px; color: var(--muted); margin-top: 2px; font-family: 'DM Mono', monospace; }

  .db-mono {
    font-family: 'DM Mono', monospace;
    font-size: 10px;
    background: var(--surface-hi);
    color: var(--accent);
    padding: 2px 7px;
    border-radius: 4px;
    border: 0.5px solid var(--border);
  }

  .db-issue-count {
    display: inline-block;
    font-family: 'DM Mono', monospace;
    font-size: 10px;
    font-weight: 500;
    padding: 2px 8px;
    border-radius: 10px;
    background: ${T.redBg};
    color: var(--red);
    border: 0.5px solid ${T.red}44;
  }
  .db-zero { font-size: 12px; color: var(--dim); font-family: 'DM Mono', monospace; }

  .db-overdue-date {
    font-family: 'DM Mono', monospace;
    font-size: 11px;
    color: var(--red);
  }

  /* ── Section label ── */
  .db-section-label {
    font-size: 10px;
    font-weight: 500;
    letter-spacing: 2px;
    text-transform: uppercase;
    color: var(--dim);
    margin-bottom: 10px;
    padding-left: 2px;
  }

  /* ── Pill badges ── */
  .db-pill {
    display: inline-flex;
    align-items: center;
    gap: 5px;
    padding: 3px 9px;
    border-radius: 20px;
    font-size: 10px;
    font-weight: 500;
    letter-spacing: 0.2px;
    border: 0.5px solid;
  }
  .db-pill-dot { width: 4px; height: 4px; border-radius: 50%; }

  .pill-critical { background: ${T.redBg};    color: #F5BABA; border-color: ${T.red}55;    }
  .pill-high     { background: ${T.amberBg};  color: #F5D498; border-color: ${T.amber}55;  }
  .pill-medium   { background: #1A1500;        color: #F5E47A; border-color: #F5C84255;     }
  .pill-low      { background: ${T.greenBg};   color: #A8EFC6; border-color: ${T.green}55;  }
  .pill-compliant   { background: ${T.greenBg};  color: #A8EFC6; border-color: ${T.green}55; }
  .pill-noncompliant{ background: ${T.redBg};    color: #F5BABA; border-color: ${T.red}55;   }
  .pill-warning     { background: ${T.amberBg};  color: #F5D498; border-color: ${T.amber}55; }
  .pill-open        { background: ${T.redBg};    color: #F5BABA; border-color: ${T.red}55;   }
  .pill-inprogress  { background: ${T.amberBg};  color: #F5D498; border-color: ${T.amber}55; }
  .pill-resolved    { background: ${T.greenBg};  color: #A8EFC6; border-color: ${T.green}55; }
  .pill-closed      { background: #111318;        color: var(--muted); border-color: var(--border); }
  .pill-deferred    { background: ${T.purpleBg}; color: #C9B2F5; border-color: ${T.purple}55; }

  .db-open-badge {
    display: inline-block;
    padding: 2px 9px;
    border-radius: 20px;
    font-size: 10px;
    font-weight: 600;
    font-family: 'DM Mono', monospace;
    background: ${T.redBg};
    color: var(--red);
    border: 0.5px solid ${T.red}44;
  }

  .db-empty {
    padding: 32px;
    text-align: center;
    font-size: 12px;
    color: var(--muted);
  }

  /* ── Divider ── */
  .db-divider {
    height: 0.5px;
    background: var(--border);
    margin: 24px 0;
  }

  /* ── Tooltip override ── */
  .recharts-tooltip-wrapper { outline: none !important; }
`;

/* ─── Pill component ──────────────────────────────────────────────────────── */
function Pill({ value }) {
  const map = {
    Critical: 'pill-critical', High: 'pill-high', Medium: 'pill-medium', Low: 'pill-low',
    Compliant: 'pill-compliant', 'Non-Compliant': 'pill-noncompliant', Warning: 'pill-warning',
    Open: 'pill-open', 'In Progress': 'pill-inprogress', Resolved: 'pill-resolved',
    Closed: 'pill-closed', Deferred: 'pill-deferred',
  };
  const dotColor = {
    Critical: T.red, High: T.amber, Medium: '#F5C842', Low: T.green,
    Compliant: T.green, 'Non-Compliant': T.red, Warning: T.amber,
    Open: T.red, 'In Progress': T.amber, Resolved: T.green,
    Closed: T.muted, Deferred: T.purple,
  };
  return (
    <span className={`db-pill ${map[value] || 'pill-closed'}`}>
      <span className="db-pill-dot" style={{ background: dotColor[value] || T.muted }} />
      {value}
    </span>
  );
}

/* ─── Score ring ──────────────────────────────────────────────────────────── */
function Ring({ score, color }) {
  const r = 28, circ = 2 * Math.PI * r;
  const offset = circ - (score / 100) * circ;
  return (
    <div className="db-ring-wrap">
      <svg width="72" height="72" viewBox="0 0 72 72">
        <circle cx="36" cy="36" r={r} fill="none" stroke={T.border} strokeWidth="5" />
        <circle cx="36" cy="36" r={r} fill="none" stroke={color} strokeWidth="5"
          strokeDasharray={circ} strokeDashoffset={offset} strokeLinecap="round"
          style={{ transition: 'stroke-dashoffset 1.4s cubic-bezier(.22,1,.36,1)' }} />
      </svg>
      <div className="db-ring-inner">
        <span className="db-ring-pct" style={{ color }}>{score}%</span>
        <span className="db-ring-label">SCORE</span>
      </div>
    </div>
  );
}

/* ─── KPI card ────────────────────────────────────────────────────────────── */
function KPI({ label, value, sub, color, pct, accent }) {
  return (
    <div className={`db-kpi accent-${accent}`}>
      <div className="db-kpi-label">{label}</div>
      <div className="db-kpi-value" style={{ color }}>{value}</div>
      <div className="db-kpi-sub">{sub}</div>
      <div className="db-kpi-bar">
        <div className="db-kpi-bar-fill" style={{ width: `${Math.min(pct, 100)}%`, background: color }} />
      </div>
    </div>
  );
}

/* ─── Custom tooltip ──────────────────────────────────────────────────────── */
function CustomTooltip({ active, payload, label }) {
  if (!active || !payload?.length) return null;
  return (
    <div style={{ background: T.surfaceHi, border: `0.5px solid ${T.borderHi}`, borderRadius: 8, padding: '8px 12px', fontSize: 12, color: T.text }}>
      {label && <div style={{ color: T.muted, marginBottom: 4, fontSize: 10, letterSpacing: 1 }}>{label}</div>}
      {payload.map((p, i) => (
        <div key={i} style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          <span style={{ width: 6, height: 6, borderRadius: '50%', background: p.fill || p.color, flexShrink: 0 }} />
          <span style={{ color: T.muted }}>{p.name || 'Count'}:</span>
          <span style={{ fontFamily: 'DM Mono, monospace', fontWeight: 500 }}>{p.value}</span>
        </div>
      ))}
    </div>
  );
}

/* ─── Score color helper ──────────────────────────────────────────────────── */
const sc = s => s >= 70 ? T.green : s >= 50 ? T.amber : T.red;

/* ─── Dashboard ───────────────────────────────────────────────────────────── */
export default function Dashboard() {
  const [stats, setStats] = useState(null);
  const [table, setTable] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([dashboardApi.getStats(), dashboardApi.getComplianceTable()])
      .then(([s, t]) => { setStats(s); setTable(t); })
      .catch(() => toast.error('Failed to load dashboard'))
      .finally(() => setLoading(false));
  }, []);

  if (loading) return (
    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: 320, background: T.bg }}>
      <div style={{ width: 28, height: 28, border: `2px solid ${T.border}`, borderTop: `2px solid ${T.accent}`, borderRadius: '50%', animation: 'spin 0.8s linear infinite' }} />
      <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
    </div>
  );
  if (!stats) return null;

  const { summary, charts, recentIssues, overdueReviews } = stats;

  const riskData  = charts.riskDistribution.map(r => ({ name: r._id || 'Unknown', value: r.count }));
  const issueData = charts.issueStatusDist.map(r => ({ name: r._id || 'Unknown', value: r.count }));
  const catData   = charts.reqByCategory.map(r => ({ name: r._id || 'Unknown', count: r.count }));

  const now = new Date().toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric', hour: '2-digit', minute: '2-digit' });

  return (
    <>
      <style>{CSS}</style>
      <div className="db">

        {/* Header */}
        <div className="db-header">
          <div className="db-header-left">
            <div className="db-eyebrow">Enterprise Risk Platform</div>
            <div className="db-title">Compliance Dashboard</div>
            <div className="db-subtitle">Regulatory overview · {summary.totalRequirements} requirements tracked</div>
          </div>
          <div className="db-header-right">
            <div className="db-live-dot" />
            <div className="db-timestamp">{now}</div>
          </div>
        </div>

        {/* Alerts */}
        {(summary.overdueReviews > 0 || summary.nonCompliantReqs > 0) && (
          <div className="db-alerts">
            {summary.overdueReviews > 0 && (
              <div className="db-alert db-alert-red">
                <span className="db-alert-icon">⚠</span>
                <span><strong>{summary.overdueReviews} review{summary.overdueReviews > 1 ? 's' : ''} overdue</strong> — immediate attention required</span>
              </div>
            )}
            {summary.nonCompliantReqs > 0 && (
              <div className="db-alert db-alert-amber">
                <span className="db-alert-icon">◈</span>
                <span><strong>{summary.nonCompliantReqs} non-compliant requirement{summary.nonCompliantReqs > 1 ? 's' : ''}</strong> pending remediation</span>
              </div>
            )}
          </div>
        )}

        {/* KPIs */}
        <div className="db-section-label">Key Metrics</div>
        <div className="db-kpi-grid">
          <KPI label="Total Requirements" value={summary.totalRequirements} sub={`${summary.compliantReqs} compliant`} color={T.blue} pct={(summary.compliantReqs / summary.totalRequirements) * 100} accent="blue" />
          <KPI label="Compliant" value={summary.compliantReqs} sub={`${summary.complianceScore}% rate`} color={T.green} pct={summary.complianceScore} accent="green" />
          <KPI label="Non-Compliant" value={summary.nonCompliantReqs} sub="Immediate action" color={T.red} pct={(summary.nonCompliantReqs / summary.totalRequirements) * 100} accent="red" />
          <KPI label="Warnings" value={summary.warningReqs} sub="Under review" color={T.amber} pct={(summary.warningReqs / summary.totalRequirements) * 100} accent="amber" />
          <KPI label="Open Issues" value={summary.openIssues} sub={`${summary.inProgressIssues} in progress`} color={T.red} pct={30} accent="red" />
          <KPI label="High / Critical" value={summary.highRisks + summary.criticalRisks} sub={`${summary.criticalRisks} critical`} color={T.purple} pct={25} accent="purple" />
        </div>

        {/* Score rings */}
        <div className="db-section-label">Performance Scores</div>
        <div className="db-score-row">
          {[
            { title: 'Compliance Score', sub: `${summary.totalRequirements} requirements tracked`, score: summary.complianceScore },
            { title: 'Control Effectiveness', sub: `${summary.totalControls} controls evaluated`, score: summary.controlEffectiveness },
            { title: 'Review Completion', sub: `${summary.totalReviews} reviews scheduled`, score: summary.reviewCompletion },
          ].map(({ title, sub, score }) => (
            <div key={title} className="db-score-card">
              <Ring score={score} color={sc(score)} />
              <div className="db-score-info">
                <div className="db-score-title">{title}</div>
                <div className="db-score-sub">{sub}</div>
                <div className="db-track">
                  <div className="db-track-fill" style={{ width: `${score}%`, background: sc(score) }} />
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* Charts */}
        <div className="db-section-label">Risk & Issue Analysis</div>
        <div className="db-charts-row">

          {/* Risk donut */}
          <div className="db-card">
            <div className="db-card-head">
              <span className="db-card-title">Risk Distribution</span>
              <span className="db-count-pill">{riskData.length} levels</span>
            </div>
            <div className="db-card-body">
              {riskData.length > 0 ? (
                <ResponsiveContainer width="100%" height={160}>
                  <PieChart>
                    <Pie data={riskData} cx="50%" cy="50%" innerRadius={48} outerRadius={72}
                      dataKey="value" strokeWidth={0} paddingAngle={2}>
                      {riskData.map((d, i) => <Cell key={i} fill={RISK_COLORS[d.name] || T.muted} />)}
                    </Pie>
                    <Tooltip content={<CustomTooltip />} />
                  </PieChart>
                </ResponsiveContainer>
              ) : <div className="db-empty">No risk data</div>}
            </div>
            <div className="db-legend">
              {riskData.map(d => (
                <div key={d.name} className="db-legend-item">
                  <span className="db-legend-dot" style={{ background: RISK_COLORS[d.name] || T.muted }} />
                  {d.name} <span style={{ fontFamily: 'DM Mono, monospace', marginLeft: 4 }}>({d.value})</span>
                </div>
              ))}
            </div>
          </div>

          {/* Issue donut */}
          <div className="db-card">
            <div className="db-card-head">
              <span className="db-card-title">Issue Status</span>
              <span className="db-count-pill">{issueData.length} states</span>
            </div>
            <div className="db-card-body">
              {issueData.length > 0 ? (
                <ResponsiveContainer width="100%" height={160}>
                  <PieChart>
                    <Pie data={issueData} cx="50%" cy="50%" innerRadius={48} outerRadius={72}
                      dataKey="value" strokeWidth={0} paddingAngle={2}>
                      {issueData.map((d, i) => <Cell key={i} fill={ISSUE_COLORS[d.name] || T.muted} />)}
                    </Pie>
                    <Tooltip content={<CustomTooltip />} />
                  </PieChart>
                </ResponsiveContainer>
              ) : <div className="db-empty">No issue data</div>}
            </div>
            <div className="db-legend">
              {issueData.map(d => (
                <div key={d.name} className="db-legend-item">
                  <span className="db-legend-dot" style={{ background: ISSUE_COLORS[d.name] || T.muted }} />
                  {d.name} <span style={{ fontFamily: 'DM Mono, monospace', marginLeft: 4 }}>({d.value})</span>
                </div>
              ))}
            </div>
          </div>

          {/* Category bar */}
          <div className="db-card">
            <div className="db-card-head">
              <span className="db-card-title">Requirements by Category</span>
            </div>
            <div className="db-card-body">
              {catData.length > 0 ? (
                <ResponsiveContainer width="100%" height={200}>
                  <BarChart data={catData} layout="vertical" margin={{ top: 0, right: 16, left: 0, bottom: 0 }}>
                    <CartesianGrid horizontal={false} stroke={T.border} strokeDasharray="3 3" />
                    <XAxis type="number" tick={{ fill: T.muted, fontSize: 10, fontFamily: 'DM Mono, monospace' }} axisLine={false} tickLine={false} />
                    <YAxis type="category" dataKey="name" tick={{ fill: T.muted, fontSize: 10 }} axisLine={false} tickLine={false} width={100} />
                    <Tooltip content={<CustomTooltip />} cursor={{ fill: T.surfaceHi }} />
                    <Bar dataKey="count" fill={T.accent} radius={[0, 4, 4, 0]} maxBarSize={18} />
                  </BarChart>
                </ResponsiveContainer>
              ) : <div className="db-empty">No data</div>}
            </div>
          </div>

        </div>

        {/* Recent issues + Overdue reviews */}
        <div className="db-section-label">Attention Required</div>
        <div className="db-bottom-row">

          <div className="db-card">
            <div className="db-card-head">
              <span className="db-card-title">Recent Issues</span>
              <span className="db-open-badge">{summary.openIssues} open</span>
            </div>
            {recentIssues.length === 0
              ? <div className="db-empty">No issues found</div>
              : (
                <table className="db-table">
                  <thead>
                    <tr><th>Issue</th><th>Severity</th><th>Status</th></tr>
                  </thead>
                  <tbody>
                    {recentIssues.map(issue => (
                      <tr key={issue._id}>
                        <td>
                          <div className="db-cell-name">{issue.title}</div>
                          <div className="db-cell-meta">{issue.code}</div>
                        </td>
                        <td><Pill value={issue.severity} /></td>
                        <td><Pill value={issue.status} /></td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              )}
          </div>

          <div className="db-card">
            <div className="db-card-head">
              <span className="db-card-title">Overdue Reviews</span>
              <span className="db-open-badge">{summary.overdueReviews} overdue</span>
            </div>
            {overdueReviews.length === 0
              ? <div className="db-empty">No overdue reviews</div>
              : (
                <table className="db-table">
                  <thead>
                    <tr><th>Review</th><th>Type</th><th>Due</th></tr>
                  </thead>
                  <tbody>
                    {overdueReviews.map(r => (
                      <tr key={r._id}>
                        <td className="db-cell-name">{r.title}</td>
                        <td><span style={{ fontSize: 11, color: T.muted }}>{r.type}</span></td>
                        <td>
                          <span className="db-overdue-date">
                            {r.scheduledDate ? new Date(r.scheduledDate).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }) : '—'}
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              )}
          </div>

        </div>

        {/* Full compliance table */}
        <div className="db-section-label">Compliance Status Table</div>
        <div className="db-card">
          <div className="db-card-head">
            <span className="db-card-title">All Requirements</span>
            <span className="db-count-pill">{table.length} entries</span>
          </div>
          <div style={{ overflowX: 'auto' }}>
            <table className="db-table">
              <thead>
                <tr>
                  <th>Code</th>
                  <th>Requirement</th>
                  <th>Category</th>
                  <th>Status</th>
                  <th>Priority</th>
                  <th>Risk</th>
                  <th>Issues</th>
                  <th>Recommendation</th>
                </tr>
              </thead>
              <tbody>
                {table.map(row => (
                  <tr key={row._id}>
                    <td><span className="db-mono">{row.code}</span></td>
                    <td>
                      <div className="db-cell-name" style={{ maxWidth: 200 }}>{row.title}</div>
                    </td>
                    <td><span style={{ fontSize: 11, color: T.muted }}>{row.category}</span></td>
                    <td><Pill value={row.status} /></td>
                    <td><Pill value={row.priority} /></td>
                    <td><Pill value={row.riskLevel} /></td>
                    <td>
                      {row.openIssues > 0
                        ? <span className="db-issue-count">{row.openIssues}</span>
                        : <span className="db-zero">—</span>}
                    </td>
                    <td style={{ fontSize: 11, color: T.muted, maxWidth: 220, lineHeight: 1.5 }}>{row.recommendation}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

      </div>
    </>
  );
}
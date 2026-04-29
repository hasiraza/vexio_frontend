import React, { useState, useEffect } from 'react';
import { RadarChart, Radar, PolarGrid, PolarAngleAxis, ResponsiveContainer, PieChart, Pie, Cell, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend } from 'recharts';
import { dashboardApi } from '../utils/api';
import StatusBadge from '../components/StatusBadge';
import toast from 'react-hot-toast';

const RISK_COLORS = { Critical: '#dc2626', High: '#ef4444', Medium: '#f59e0b', Low: '#22c55e' };
const ISSUE_COLORS = { Open: '#ef4444', 'In Progress': '#f59e0b', Resolved: '#22c55e', Closed: '#64748b', Deferred: '#a855f7' };

function ScoreRing({ score, color = '#3b82f6' }) {
  const r = 30, circ = 2 * Math.PI * r;
  const offset = circ - (score / 100) * circ;
  return (
    <div className="score-ring">
      <svg width="80" height="80" viewBox="0 0 80 80">
        <circle cx="40" cy="40" r={r} fill="none" stroke="var(--border)" strokeWidth="8" />
        <circle cx="40" cy="40" r={r} fill="none" stroke={color} strokeWidth="8"
          strokeDasharray={circ} strokeDashoffset={offset}
          strokeLinecap="round" style={{ transition: 'stroke-dashoffset 1s ease' }} />
      </svg>
      <div className="score-text">
        <div className="score-num" style={{ color }}>{score}%</div>
        <div className="score-pct">Score</div>
      </div>
    </div>
  );
}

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

  if (loading) return <div className="loading-overlay"><div className="spinner"></div></div>;
  if (!stats) return null;

  const { summary, charts, recentIssues, overdueReviews } = stats;

  const riskChartData = charts.riskDistribution.map(r => ({ name: r._id || 'Unknown', value: r.count }));
  const issueChartData = charts.issueStatusDist.map(r => ({ name: r._id || 'Unknown', value: r.count }));
  const catData = charts.reqByCategory.map(r => ({ name: r._id || 'Unknown', count: r.count }));

  return (
    <div>
      {/* Alerts */}
      {summary.overdueReviews > 0 && (
        <div className="alert alert-red" style={{ marginBottom: 20 }}>
          ⚠ <strong>{summary.overdueReviews} review(s) overdue.</strong> Immediate attention required.
        </div>
      )}
      {summary.nonCompliantReqs > 0 && (
        <div className="alert alert-yellow" style={{ marginBottom: 20 }}>
          ⚡ <strong>{summary.nonCompliantReqs} non-compliant requirement(s)</strong> require remediation.
        </div>
      )}

      {/* Summary Stats */}
      <div className="stat-grid">
        <div className="stat-card blue">
          <div className="stat-label">Total Requirements</div>
          <div className="stat-value">{summary.totalRequirements}</div>
          <div className="stat-sub">{summary.compliantReqs} compliant</div>
          <div className="stat-icon">⊞</div>
        </div>
        <div className="stat-card green">
          <div className="stat-label">Compliant</div>
          <div className="stat-value">{summary.compliantReqs}</div>
          <div className="stat-sub">{summary.complianceScore}% compliance rate</div>
          <div className="stat-icon">✓</div>
        </div>
        <div className="stat-card red">
          <div className="stat-label">Non-Compliant</div>
          <div className="stat-value">{summary.nonCompliantReqs}</div>
          <div className="stat-sub">Needs immediate action</div>
          <div className="stat-icon">✗</div>
        </div>
        <div className="stat-card yellow">
          <div className="stat-label">Warnings</div>
          <div className="stat-value">{summary.warningReqs}</div>
          <div className="stat-sub">Under review</div>
          <div className="stat-icon">⚠</div>
        </div>
        <div className="stat-card red">
          <div className="stat-label">Open Issues</div>
          <div className="stat-value">{summary.openIssues}</div>
          <div className="stat-sub">{summary.inProgressIssues} in progress</div>
          <div className="stat-icon">◈</div>
        </div>
        <div className="stat-card purple">
          <div className="stat-label">High Risks</div>
          <div className="stat-value">{summary.highRisks + summary.criticalRisks}</div>
          <div className="stat-sub">{summary.criticalRisks} critical</div>
          <div className="stat-icon">⚡</div>
        </div>
      </div>

      {/* Score Summary Row */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3,1fr)', gap: 16, marginBottom: 24 }}>
        <div className="card card-body" style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
          <ScoreRing score={summary.complianceScore} color={summary.complianceScore >= 70 ? '#22c55e' : summary.complianceScore >= 50 ? '#f59e0b' : '#ef4444'} />
          <div>
            <div style={{ fontWeight: 700, marginBottom: 4 }}>Compliance Score</div>
            <div style={{ fontSize: 13, color: 'var(--text-secondary)' }}>{summary.totalRequirements} requirements tracked</div>
            <div className="progress-bar" style={{ marginTop: 8, width: 120 }}>
              <div className={`progress-fill ${summary.complianceScore >= 70 ? 'green' : summary.complianceScore >= 50 ? 'yellow' : 'red'}`} style={{ width: `${summary.complianceScore}%` }}></div>
            </div>
          </div>
        </div>
        <div className="card card-body" style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
          <ScoreRing score={summary.controlEffectiveness} color={summary.controlEffectiveness >= 70 ? '#22c55e' : '#f59e0b'} />
          <div>
            <div style={{ fontWeight: 700, marginBottom: 4 }}>Control Effectiveness</div>
            <div style={{ fontSize: 13, color: 'var(--text-secondary)' }}>{summary.totalControls} controls evaluated</div>
            <div className="progress-bar" style={{ marginTop: 8, width: 120 }}>
              <div className={`progress-fill ${summary.controlEffectiveness >= 70 ? 'green' : 'yellow'}`} style={{ width: `${summary.controlEffectiveness}%` }}></div>
            </div>
          </div>
        </div>
        <div className="card card-body" style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
          <ScoreRing score={summary.reviewCompletion} color={summary.reviewCompletion >= 70 ? '#22c55e' : '#f59e0b'} />
          <div>
            <div style={{ fontWeight: 700, marginBottom: 4 }}>Review Completion</div>
            <div style={{ fontSize: 13, color: 'var(--text-secondary)' }}>{summary.totalReviews} reviews scheduled</div>
            <div className="progress-bar" style={{ marginTop: 8, width: 120 }}>
              <div className={`progress-fill ${summary.reviewCompletion >= 70 ? 'green' : 'yellow'}`} style={{ width: `${summary.reviewCompletion}%` }}></div>
            </div>
          </div>
        </div>
      </div>

      {/* Charts */}
      <div className="charts-grid">
        {/* Risk Distribution */}
        <div className="card">
          <div className="card-header"><div className="card-title">Risk Distribution</div></div>
          <div className="card-body">
            {riskChartData.length > 0 ? (
              <ResponsiveContainer width="100%" height={220}>
                <PieChart>
                  <Pie data={riskChartData} cx="50%" cy="50%" innerRadius={55} outerRadius={85} dataKey="value" label={({ name, value }) => `${name}: ${value}`} labelLine={false}>
                    {riskChartData.map((entry, i) => (
                      <Cell key={i} fill={RISK_COLORS[entry.name] || '#64748b'} />
                    ))}
                  </Pie>
                  <Tooltip contentStyle={{ background: 'var(--bg-card)', border: '1px solid var(--border)', borderRadius: 8, fontSize: 12 }} />
                </PieChart>
              </ResponsiveContainer>
            ) : <div className="empty-state" style={{ padding: 30 }}><p>No risk data yet</p></div>}
          </div>
        </div>

        {/* Issue Status */}
        <div className="card">
          <div className="card-header"><div className="card-title">Issue Status</div></div>
          <div className="card-body">
            {issueChartData.length > 0 ? (
              <ResponsiveContainer width="100%" height={220}>
                <PieChart>
                  <Pie data={issueChartData} cx="50%" cy="50%" outerRadius={85} dataKey="value">
                    {issueChartData.map((entry, i) => (
                      <Cell key={i} fill={ISSUE_COLORS[entry.name] || '#64748b'} />
                    ))}
                  </Pie>
                  <Tooltip contentStyle={{ background: 'var(--bg-card)', border: '1px solid var(--border)', borderRadius: 8, fontSize: 12 }} />
                  <Legend wrapperStyle={{ fontSize: 12, color: 'var(--text-secondary)' }} />
                </PieChart>
              </ResponsiveContainer>
            ) : <div className="empty-state" style={{ padding: 30 }}><p>No issue data yet</p></div>}
          </div>
        </div>

        {/* Requirements by Category */}
        <div className="card">
          <div className="card-header"><div className="card-title">Requirements by Category</div></div>
          <div className="card-body">
            {catData.length > 0 ? (
              <ResponsiveContainer width="100%" height={220}>
                <BarChart data={catData} margin={{ top: 5, right: 10, left: -20, bottom: 5 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="var(--border-subtle)" />
                  <XAxis dataKey="name" tick={{ fill: 'var(--text-muted)', fontSize: 11 }} />
                  <YAxis tick={{ fill: 'var(--text-muted)', fontSize: 11 }} />
                  <Tooltip contentStyle={{ background: 'var(--bg-card)', border: '1px solid var(--border)', borderRadius: 8, fontSize: 12 }} />
                  <Bar dataKey="count" fill="#3b82f6" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            ) : <div className="empty-state" style={{ padding: 30 }}><p>No data yet</p></div>}
          </div>
        </div>
      </div>

      {/* Bottom row: Recent issues + Overdue reviews */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 20, marginBottom: 24 }}>
        <div className="card">
          <div className="card-header">
            <div className="card-title">Recent Issues</div>
            <span className="badge badge-red">{summary.openIssues} Open</span>
          </div>
          <div className="table-wrapper">
            {recentIssues.length === 0 ? (
              <div className="empty-state" style={{ padding: 30 }}><p>No issues found</p></div>
            ) : (
              <table>
                <thead><tr><th>Issue</th><th>Severity</th><th>Status</th></tr></thead>
                <tbody>
                  {recentIssues.map(issue => (
                    <tr key={issue._id}>
                      <td><div style={{ fontWeight: 600, fontSize: 13 }}>{issue.title}</div><div style={{ fontSize: 11, color: 'var(--text-muted)' }}>{issue.code}</div></td>
                      <td><StatusBadge value={issue.severity} size="sm" /></td>
                      <td><StatusBadge value={issue.status} size="sm" /></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
        </div>

        <div className="card">
          <div className="card-header">
            <div className="card-title">Overdue Reviews</div>
            <span className="badge badge-red">{summary.overdueReviews} Overdue</span>
          </div>
          <div className="table-wrapper">
            {overdueReviews.length === 0 ? (
              <div className="empty-state" style={{ padding: 30 }}><p>No overdue reviews</p></div>
            ) : (
              <table>
                <thead><tr><th>Review</th><th>Type</th><th>Due</th></tr></thead>
                <tbody>
                  {overdueReviews.map(r => (
                    <tr key={r._id}>
                      <td><div style={{ fontWeight: 600, fontSize: 13 }}>{r.title}</div></td>
                      <td><span style={{ fontSize: 12, color: 'var(--text-secondary)' }}>{r.type}</span></td>
                      <td><span style={{ fontSize: 12, color: 'var(--red)' }}>{r.scheduledDate ? new Date(r.scheduledDate).toLocaleDateString() : '—'}</span></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
        </div>
      </div>

      {/* Compliance Table */}
      <div className="card">
        <div className="card-header">
          <div className="card-title">Compliance Status Table</div>
          <span style={{ fontSize: 12, color: 'var(--text-muted)' }}>{table.length} requirements</span>
        </div>
        <div className="table-wrapper">
          <table>
            <thead>
              <tr>
                <th>Code</th>
                <th>Requirement</th>
                <th>Category</th>
                <th>Status</th>
                <th>Priority</th>
                <th>Risk Level</th>
                <th>Open Issues</th>
                <th>Recommendation</th>
              </tr>
            </thead>
            <tbody>
              {table.map(row => (
                <tr key={row._id}>
                  <td><code className="mono" style={{ fontSize: 11, color: 'var(--accent)' }}>{row.code}</code></td>
                  <td><div style={{ fontWeight: 500, maxWidth: 200 }}>{row.title}</div></td>
                  <td><span style={{ fontSize: 12, color: 'var(--text-secondary)' }}>{row.category}</span></td>
                  <td><StatusBadge value={row.status} size="sm" /></td>
                  <td><StatusBadge value={row.priority} size="sm" /></td>
                  <td><StatusBadge value={row.riskLevel} size="sm" /></td>
                  <td>
                    {row.openIssues > 0 ? (
                      <span style={{ background: 'var(--red-bg)', color: 'var(--red)', padding: '2px 8px', borderRadius: 10, fontSize: 11, fontWeight: 700 }}>
                        {row.openIssues}
                      </span>
                    ) : <span style={{ color: 'var(--text-muted)' }}>0</span>}
                  </td>
                  <td style={{ fontSize: 12, color: 'var(--text-secondary)', maxWidth: 200 }}>{row.recommendation}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

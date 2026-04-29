import React, { useState, useEffect } from 'react';
import CrudTable from '../components/CrudTable';
import { risksApi, requirementsApi } from '../utils/api';
import StatusBadge from '../components/StatusBadge';

function RiskForm({ initialData, onSave, onCancel }) {
  const [form, setForm] = useState({
    code: '', title: '', description: '', category: 'Operational',
    likelihood: 3, impact: 3, status: 'Open', owner: '',
    requirement: '', mitigationPlan: '', notes: '', dueDate: '',
    ...initialData,
    requirement: initialData?.requirement?._id || initialData?.requirement || '',
    dueDate: initialData?.dueDate ? initialData.dueDate.slice(0, 10) : '',
  });
  const [requirements, setRequirements] = useState([]);

  useEffect(() => {
    requirementsApi.getAll({ limit: 200 }).then(r => setRequirements(r.data || [])).catch(() => {});
  }, []);

  const set = (k, v) => setForm(f => ({ ...f, [k]: v }));
  const rating = form.likelihood * form.impact;
  const riskLevel = rating >= 20 ? 'Critical' : rating >= 12 ? 'High' : rating >= 6 ? 'Medium' : 'Low';
  const riskColor = { Critical: 'var(--red)', High: 'var(--red)', Medium: 'var(--yellow)', Low: 'var(--green)' }[riskLevel];

  return (
    <form onSubmit={e => { e.preventDefault(); onSave(form); }}>
      <div className="modal-body">
        {/* Risk Calculator */}
        <div style={{ background: 'var(--bg-secondary)', borderRadius: 12, padding: 16, marginBottom: 20, border: '1px solid var(--border-subtle)' }}>
          <div style={{ fontSize: 12, fontWeight: 600, color: 'var(--text-muted)', textTransform: 'uppercase', marginBottom: 12 }}>Risk Calculator</div>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr auto', gap: 16, alignItems: 'center' }}>
            <div>
              <label className="form-label">Likelihood (1-5)</label>
              <input type="range" min="1" max="5" value={form.likelihood} onChange={e => set('likelihood', Number(e.target.value))} style={{ width: '100%', accentColor: 'var(--accent)' }} />
              <div style={{ textAlign: 'center', fontSize: 13, color: 'var(--text-secondary)' }}>{form.likelihood}</div>
            </div>
            <div>
              <label className="form-label">Impact (1-5)</label>
              <input type="range" min="1" max="5" value={form.impact} onChange={e => set('impact', Number(e.target.value))} style={{ width: '100%', accentColor: 'var(--accent)' }} />
              <div style={{ textAlign: 'center', fontSize: 13, color: 'var(--text-secondary)' }}>{form.impact}</div>
            </div>
            <div style={{ textAlign: 'center', padding: '12px 20px', background: 'var(--bg-card)', borderRadius: 10, border: `2px solid ${riskColor}` }}>
              <div style={{ fontSize: 28, fontWeight: 800, color: riskColor }}>{rating}</div>
              <div style={{ fontSize: 11, fontWeight: 700, color: riskColor, textTransform: 'uppercase' }}>{riskLevel}</div>
            </div>
          </div>
        </div>

        <div className="form-grid">
          <div className="form-group">
            <label className="form-label">Code *</label>
            <input className="form-control" value={form.code} onChange={e => set('code', e.target.value)} placeholder="RSK-001" required />
          </div>
          <div className="form-group">
            <label className="form-label">Category</label>
            <select className="form-control" value={form.category} onChange={e => set('category', e.target.value)}>
              {['Operational','Compliance','Financial','Reputational','Strategic','Technology'].map(c => <option key={c}>{c}</option>)}
            </select>
          </div>
          <div className="form-group form-full">
            <label className="form-label">Title *</label>
            <input className="form-control" value={form.title} onChange={e => set('title', e.target.value)} placeholder="Risk title" required />
          </div>
          <div className="form-group form-full">
            <label className="form-label">Description</label>
            <textarea className="form-control" value={form.description} onChange={e => set('description', e.target.value)} />
          </div>
          <div className="form-group">
            <label className="form-label">Status</label>
            <select className="form-control" value={form.status} onChange={e => set('status', e.target.value)}>
              {['Open','Mitigated','Accepted','Closed'].map(s => <option key={s}>{s}</option>)}
            </select>
          </div>
          <div className="form-group">
            <label className="form-label">Owner</label>
            <input className="form-control" value={form.owner} onChange={e => set('owner', e.target.value)} />
          </div>
          <div className="form-group">
            <label className="form-label">Linked Requirement</label>
            <select className="form-control" value={form.requirement} onChange={e => set('requirement', e.target.value)}>
              <option value="">None</option>
              {requirements.map(r => <option key={r._id} value={r._id}>{r.code} - {r.title}</option>)}
            </select>
          </div>
          <div className="form-group">
            <label className="form-label">Due Date</label>
            <input type="date" className="form-control" value={form.dueDate} onChange={e => set('dueDate', e.target.value)} />
          </div>
          <div className="form-group form-full">
            <label className="form-label">Mitigation Plan</label>
            <textarea className="form-control" value={form.mitigationPlan} onChange={e => set('mitigationPlan', e.target.value)} placeholder="Describe how this risk will be mitigated..." />
          </div>
        </div>
      </div>
      <div className="modal-footer">
        <button type="button" className="btn btn-secondary" onClick={onCancel}>Cancel</button>
        <button type="submit" className="btn btn-primary">Save Risk</button>
      </div>
    </form>
  );
}

const columns = [
  { key: 'code', label: 'Code', mono: true },
  { key: 'title', label: 'Risk', render: item => <div><div style={{ fontWeight: 600 }}>{item.title}</div><div style={{ fontSize: 11, color: 'var(--text-muted)' }}>{item.category}</div></div> },
  { key: 'riskRating', label: 'Rating', render: item => {
    const colors = { Critical: '#dc2626', High: '#ef4444', Medium: '#f59e0b', Low: '#22c55e' };
    const c = colors[item.riskLevel] || '#64748b';
    return <span style={{ fontSize: 18, fontWeight: 800, color: c }}>{item.riskRating}</span>;
  }},
  { key: 'riskLevel', label: 'Risk Level', badge: true },
  { key: 'likelihood', label: 'L × I', render: item => <span style={{ fontSize: 13, color: 'var(--text-secondary)' }}>{item.likelihood} × {item.impact}</span> },
  { key: 'status', label: 'Status', badge: true },
  { key: 'owner', label: 'Owner', render: item => <span style={{ fontSize: 13 }}>{item.owner || '—'}</span> },
];

export default function Risks() {
  return (
    <CrudTable
      title="Risks"
      apiModule={risksApi}
      columns={columns}
      FormComponent={RiskForm}
      filterOptions={['Open','Mitigated','Accepted','Closed']}
    />
  );
}

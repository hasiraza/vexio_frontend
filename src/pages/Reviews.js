import React, { useState, useEffect } from 'react';
import CrudTable from '../components/CrudTable';
import { reviewsApi, requirementsApi } from '../utils/api';
import StatusBadge from '../components/StatusBadge';

function ReviewForm({ initialData, onSave, onCancel }) {
  const [form, setForm] = useState({
    title: '', type: 'Periodic Review', status: 'Scheduled',
    reviewer: '', requirement: '', scheduledDate: '',
    completedDate: '', findings: '', recommendations: '',
    score: '', nextReviewDate: '', notes: '',
    ...initialData,
    requirement: initialData?.requirement?._id || initialData?.requirement || '',
    scheduledDate: initialData?.scheduledDate ? initialData.scheduledDate.slice(0, 10) : '',
    completedDate: initialData?.completedDate ? initialData.completedDate.slice(0, 10) : '',
    nextReviewDate: initialData?.nextReviewDate ? initialData.nextReviewDate.slice(0, 10) : '',
  });
  const [requirements, setRequirements] = useState([]);

  useEffect(() => {
    requirementsApi.getAll({ limit: 200 }).then(r => setRequirements(r.data || [])).catch(() => {});
  }, []);

  const set = (k, v) => setForm(f => ({ ...f, [k]: v }));

  return (
    <form onSubmit={e => { e.preventDefault(); onSave(form); }}>
      <div className="modal-body">
        <div className="form-grid">
          <div className="form-group form-full">
            <label className="form-label">Title *</label>
            <input className="form-control" value={form.title} onChange={e => set('title', e.target.value)} placeholder="Review title" required />
          </div>
          <div className="form-group">
            <label className="form-label">Type</label>
            <select className="form-control" value={form.type} onChange={e => set('type', e.target.value)}>
              {['Internal Audit','External Audit','Management Review','Periodic Review','Ad-hoc'].map(t => <option key={t}>{t}</option>)}
            </select>
          </div>
          <div className="form-group">
            <label className="form-label">Status</label>
            <select className="form-control" value={form.status} onChange={e => set('status', e.target.value)}>
              {['Scheduled','In Progress','Completed','Overdue','Cancelled'].map(s => <option key={s}>{s}</option>)}
            </select>
          </div>
          <div className="form-group">
            <label className="form-label">Reviewer</label>
            <input className="form-control" value={form.reviewer} onChange={e => set('reviewer', e.target.value)} />
          </div>
          <div className="form-group">
            <label className="form-label">Linked Requirement</label>
            <select className="form-control" value={form.requirement} onChange={e => set('requirement', e.target.value)}>
              <option value="">None</option>
              {requirements.map(r => <option key={r._id} value={r._id}>{r.code} - {r.title}</option>)}
            </select>
          </div>
          <div className="form-group">
            <label className="form-label">Scheduled Date</label>
            <input type="date" className="form-control" value={form.scheduledDate} onChange={e => set('scheduledDate', e.target.value)} />
          </div>
          <div className="form-group">
            <label className="form-label">Completed Date</label>
            <input type="date" className="form-control" value={form.completedDate} onChange={e => set('completedDate', e.target.value)} />
          </div>
          <div className="form-group">
            <label className="form-label">Score (0–100)</label>
            <input type="number" min="0" max="100" className="form-control" value={form.score} onChange={e => set('score', e.target.value)} />
          </div>
          <div className="form-group">
            <label className="form-label">Next Review Date</label>
            <input type="date" className="form-control" value={form.nextReviewDate} onChange={e => set('nextReviewDate', e.target.value)} />
          </div>
          <div className="form-group form-full">
            <label className="form-label">Findings</label>
            <textarea className="form-control" value={form.findings} onChange={e => set('findings', e.target.value)} placeholder="Key findings from the review..." />
          </div>
          <div className="form-group form-full">
            <label className="form-label">Recommendations</label>
            <textarea className="form-control" value={form.recommendations} onChange={e => set('recommendations', e.target.value)} placeholder="Recommended actions..." />
          </div>
        </div>
      </div>
      <div className="modal-footer">
        <button type="button" className="btn btn-secondary" onClick={onCancel}>Cancel</button>
        <button type="submit" className="btn btn-primary">Save Review</button>
      </div>
    </form>
  );
}

const columns = [
  { key: 'title', label: 'Review', render: item => <div style={{ fontWeight: 600 }}>{item.title}</div> },
  { key: 'type', label: 'Type', render: item => <span style={{ fontSize: 12, color: 'var(--text-secondary)' }}>{item.type}</span> },
  { key: 'status', label: 'Status', badge: true },
  { key: 'reviewer', label: 'Reviewer', render: item => <span style={{ fontSize: 13 }}>{item.reviewer || '—'}</span> },
  { key: 'scheduledDate', label: 'Scheduled', render: item => {
    if (!item.scheduledDate) return <span style={{ color: 'var(--text-muted)' }}>—</span>;
    const d = new Date(item.scheduledDate);
    const overdue = d < new Date() && item.status !== 'Completed';
    return <span style={{ fontSize: 12, color: overdue ? 'var(--red)' : 'var(--text-secondary)' }}>{d.toLocaleDateString()}{overdue ? ' ⚠' : ''}</span>;
  }},
  { key: 'score', label: 'Score', render: item => item.score ? (
    <div>
      <span style={{ fontWeight: 700, color: item.score >= 70 ? 'var(--green)' : item.score >= 50 ? 'var(--yellow)' : 'var(--red)' }}>{item.score}%</span>
    </div>
  ) : <span style={{ color: 'var(--text-muted)' }}>—</span> },
  { key: 'requirement', label: 'Requirement', render: item => item.requirement ? <span style={{ fontSize: 12, color: 'var(--accent)' }}>{item.requirement.code}</span> : <span style={{ color: 'var(--text-muted)' }}>—</span> },
];

export default function Reviews() {
  return (
    <CrudTable
      title="Reviews"
      apiModule={reviewsApi}
      columns={columns}
      FormComponent={ReviewForm}
      filterOptions={['Scheduled','In Progress','Completed','Overdue','Cancelled']}
    />
  );
}

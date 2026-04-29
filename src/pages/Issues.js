import React, { useState, useEffect } from 'react';
import CrudTable from '../components/CrudTable';
import { issuesApi, requirementsApi } from '../utils/api';
import StatusBadge from '../components/StatusBadge';

function IssueForm({ initialData, onSave, onCancel }) {
  const [form, setForm] = useState({
    code: '', title: '', description: '', severity: 'Medium',
    status: 'Open', category: 'Compliance Gap', owner: '',
    requirement: '', dueDate: '', resolvedDate: '',
    rootCause: '', actionPlan: '', notes: '', source: 'Manual',
    ...initialData,
    requirement: initialData?.requirement?._id || initialData?.requirement || '',
    dueDate: initialData?.dueDate ? initialData.dueDate.slice(0, 10) : '',
    resolvedDate: initialData?.resolvedDate ? initialData.resolvedDate.slice(0, 10) : '',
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
          <div className="form-group">
            <label className="form-label">Code *</label>
            <input className="form-control" value={form.code} onChange={e => set('code', e.target.value)} placeholder="ISS-001" required />
          </div>
          <div className="form-group">
            <label className="form-label">Source</label>
            <select className="form-control" value={form.source} onChange={e => set('source', e.target.value)}>
              {['Manual','PDF Analysis','Audit','Review'].map(s => <option key={s}>{s}</option>)}
            </select>
          </div>
          <div className="form-group form-full">
            <label className="form-label">Title *</label>
            <input className="form-control" value={form.title} onChange={e => set('title', e.target.value)} placeholder="Issue title" required />
          </div>
          <div className="form-group form-full">
            <label className="form-label">Description</label>
            <textarea className="form-control" value={form.description} onChange={e => set('description', e.target.value)} placeholder="Detailed description of the issue..." />
          </div>
          <div className="form-group">
            <label className="form-label">Severity</label>
            <select className="form-control" value={form.severity} onChange={e => set('severity', e.target.value)}>
              {['Critical','High','Medium','Low'].map(s => <option key={s}>{s}</option>)}
            </select>
          </div>
          <div className="form-group">
            <label className="form-label">Status</label>
            <select className="form-control" value={form.status} onChange={e => set('status', e.target.value)}>
              {['Open','In Progress','Resolved','Closed','Deferred'].map(s => <option key={s}>{s}</option>)}
            </select>
          </div>
          <div className="form-group">
            <label className="form-label">Category</label>
            <select className="form-control" value={form.category} onChange={e => set('category', e.target.value)}>
              {['Compliance Gap','Control Failure','Policy Violation','Process Gap','Documentation','Other'].map(c => <option key={c}>{c}</option>)}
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
              {requirements.map(r => <option key={r._id} value={r._id}>{r.code} – {r.title}</option>)}
            </select>
          </div>
          <div className="form-group">
            <label className="form-label">Due Date</label>
            <input type="date" className="form-control" value={form.dueDate} onChange={e => set('dueDate', e.target.value)} />
          </div>
          <div className="form-group">
            <label className="form-label">Resolved Date</label>
            <input type="date" className="form-control" value={form.resolvedDate} onChange={e => set('resolvedDate', e.target.value)} />
          </div>
          <div className="form-group form-full">
            <label className="form-label">Root Cause</label>
            <textarea className="form-control" value={form.rootCause} onChange={e => set('rootCause', e.target.value)} placeholder="What caused this issue?" />
          </div>
          <div className="form-group form-full">
            <label className="form-label">Action Plan</label>
            <textarea className="form-control" value={form.actionPlan} onChange={e => set('actionPlan', e.target.value)} placeholder="Steps to resolve this issue..." />
          </div>
          <div className="form-group form-full">
            <label className="form-label">Notes</label>
            <textarea className="form-control" value={form.notes} onChange={e => set('notes', e.target.value)} />
          </div>
        </div>
      </div>
      <div className="modal-footer">
        <button type="button" className="btn btn-secondary" onClick={onCancel}>Cancel</button>
        <button type="submit" className="btn btn-primary">Save Issue</button>
      </div>
    </form>
  );
}

const columns = [
  { key: 'code', label: 'Code', mono: true },
  { key: 'title', label: 'Issue', render: item => (
    <div>
      <div style={{ fontWeight: 600 }}>{item.title}</div>
      <div style={{ fontSize: 11, color: 'var(--text-muted)' }}>{item.category}</div>
    </div>
  )},
  { key: 'severity', label: 'Severity', badge: true },
  { key: 'status', label: 'Status', badge: true },
  { key: 'owner', label: 'Owner', render: item => <span style={{ fontSize: 13 }}>{item.owner || '—'}</span> },
  { key: 'dueDate', label: 'Due Date', render: item => {
    if (!item.dueDate) return <span style={{ color: 'var(--text-muted)' }}>—</span>;
    const d = new Date(item.dueDate);
    const overdue = d < new Date() && !['Resolved','Closed'].includes(item.status);
    return <span style={{ fontSize: 12, color: overdue ? 'var(--red)' : 'var(--text-secondary)', fontWeight: overdue ? 700 : 400 }}>{d.toLocaleDateString()}{overdue ? ' ⚠' : ''}</span>;
  }},
  { key: 'source', label: 'Source', render: item => <span style={{ fontSize: 11, color: 'var(--text-muted)' }}>{item.source}</span> },
  { key: 'requirement', label: 'Req.', render: item => item.requirement ? <span style={{ fontSize: 12, color: 'var(--accent)' }}>{item.requirement.code}</span> : <span style={{ color: 'var(--text-muted)' }}>—</span> },
];

export default function Issues() {
  return (
    <CrudTable
      title="Issues"
      apiModule={issuesApi}
      columns={columns}
      FormComponent={IssueForm}
      filterOptions={['Open','In Progress','Resolved','Closed','Deferred']}
    />
  );
}

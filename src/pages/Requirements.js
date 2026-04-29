import React, { useState } from 'react';
import CrudTable from '../components/CrudTable';
import { requirementsApi } from '../utils/api';
import StatusBadge from '../components/StatusBadge';

function RequirementForm({ initialData, onSave, onCancel }) {
  const [form, setForm] = useState({
    code: '', title: '', description: '', category: 'Regulatory',
    status: 'Pending', priority: 'Medium', framework: 'ISO 27001',
    owner: '', dueDate: '', notes: '', tags: '',
    ...initialData,
    dueDate: initialData?.dueDate ? initialData.dueDate.slice(0, 10) : '',
    tags: Array.isArray(initialData?.tags) ? initialData.tags.join(', ') : (initialData?.tags || ''),
  });

  const set = (k, v) => setForm(f => ({ ...f, [k]: v }));

  const handleSubmit = (e) => {
    e.preventDefault();
    onSave({ ...form, tags: form.tags ? form.tags.split(',').map(t => t.trim()) : [] });
  };

  return (
    <form onSubmit={handleSubmit}>
      <div className="modal-body">
        <div className="form-grid">
          <div className="form-group">
            <label className="form-label">Code *</label>
            <input className="form-control" value={form.code} onChange={e => set('code', e.target.value)} placeholder="REQ-001" required />
          </div>
          <div className="form-group">
            <label className="form-label">Framework</label>
            <select className="form-control" value={form.framework} onChange={e => set('framework', e.target.value)}>
              {['ISO 27001','GDPR','NIST','PCI-DSS','SOC 2','ISO 22301','HIPAA','Other'].map(f => <option key={f}>{f}</option>)}
            </select>
          </div>
          <div className="form-group form-full">
            <label className="form-label">Title *</label>
            <input className="form-control" value={form.title} onChange={e => set('title', e.target.value)} placeholder="Requirement title" required />
          </div>
          <div className="form-group form-full">
            <label className="form-label">Description</label>
            <textarea className="form-control" value={form.description} onChange={e => set('description', e.target.value)} placeholder="Detailed description..." />
          </div>
          <div className="form-group">
            <label className="form-label">Category</label>
            <select className="form-control" value={form.category} onChange={e => set('category', e.target.value)}>
              {['Legal','Regulatory','Internal','Industry Standard'].map(c => <option key={c}>{c}</option>)}
            </select>
          </div>
          <div className="form-group">
            <label className="form-label">Status</label>
            <select className="form-control" value={form.status} onChange={e => set('status', e.target.value)}>
              {['Compliant','Non-Compliant','Warning','Pending'].map(s => <option key={s}>{s}</option>)}
            </select>
          </div>
          <div className="form-group">
            <label className="form-label">Priority</label>
            <select className="form-control" value={form.priority} onChange={e => set('priority', e.target.value)}>
              {['Critical','High','Medium','Low'].map(p => <option key={p}>{p}</option>)}
            </select>
          </div>
          <div className="form-group">
            <label className="form-label">Owner</label>
            <input className="form-control" value={form.owner} onChange={e => set('owner', e.target.value)} placeholder="e.g. CISO, DPO" />
          </div>
          <div className="form-group">
            <label className="form-label">Due Date</label>
            <input type="date" className="form-control" value={form.dueDate} onChange={e => set('dueDate', e.target.value)} />
          </div>
          <div className="form-group">
            <label className="form-label">Tags (comma-separated)</label>
            <input className="form-control" value={form.tags} onChange={e => set('tags', e.target.value)} placeholder="gdpr, data, privacy" />
          </div>
          <div className="form-group form-full">
            <label className="form-label">Notes</label>
            <textarea className="form-control" value={form.notes} onChange={e => set('notes', e.target.value)} placeholder="Additional notes..." />
          </div>
        </div>
      </div>
      <div className="modal-footer">
        <button type="button" className="btn btn-secondary" onClick={onCancel}>Cancel</button>
        <button type="submit" className="btn btn-primary">Save Requirement</button>
      </div>
    </form>
  );
}

const columns = [
  { key: 'code', label: 'Code', mono: true },
  { key: 'title', label: 'Title', render: item => <div><div style={{ fontWeight: 600 }}>{item.title}</div><div style={{ fontSize: 11, color: 'var(--text-muted)' }}>{item.framework}</div></div> },
  { key: 'category', label: 'Category', render: item => <span style={{ fontSize: 12, color: 'var(--text-secondary)' }}>{item.category}</span> },
  { key: 'status', label: 'Status', badge: true },
  { key: 'priority', label: 'Priority', badge: true },
  { key: 'owner', label: 'Owner', render: item => <span style={{ fontSize: 13 }}>{item.owner || '—'}</span> },
  { key: 'dueDate', label: 'Due Date', render: item => {
    if (!item.dueDate) return <span style={{ color: 'var(--text-muted)' }}>—</span>;
    const d = new Date(item.dueDate);
    const overdue = d < new Date() && item.status !== 'Compliant';
    return <span style={{ color: overdue ? 'var(--red)' : 'var(--text-secondary)', fontSize: 12 }}>{d.toLocaleDateString()}</span>;
  }},
];

export default function Requirements() {
  return (
    <CrudTable
      title="Requirements"
      apiModule={requirementsApi}
      columns={columns}
      FormComponent={RequirementForm}
      filterOptions={['Compliant','Non-Compliant','Warning','Pending']}
    />
  );
}

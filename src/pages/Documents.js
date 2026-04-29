import React, { useState, useEffect } from 'react';
import CrudTable from '../components/CrudTable';
import { documentsApi, requirementsApi } from '../utils/api';
import StatusBadge from '../components/StatusBadge';

function DocumentForm({ initialData, onSave, onCancel }) {
  const [form, setForm] = useState({
    title: '', type: 'Policy', status: 'Current', version: '1.0',
    owner: '', requirement: '', expiryDate: '', reviewDate: '',
    notes: '', tags: '',
    ...initialData,
    requirement: initialData?.requirement?._id || initialData?.requirement || '',
    expiryDate: initialData?.expiryDate ? initialData.expiryDate.slice(0, 10) : '',
    reviewDate: initialData?.reviewDate ? initialData.reviewDate.slice(0, 10) : '',
    tags: Array.isArray(initialData?.tags) ? initialData.tags.join(', ') : (initialData?.tags || ''),
  });
  const [requirements, setRequirements] = useState([]);

  useEffect(() => {
    requirementsApi.getAll({ limit: 200 }).then(r => setRequirements(r.data || [])).catch(() => {});
  }, []);

  const set = (k, v) => setForm(f => ({ ...f, [k]: v }));

  return (
    <form onSubmit={e => { e.preventDefault(); onSave({ ...form, tags: form.tags ? form.tags.split(',').map(t => t.trim()) : [] }); }}>
      <div className="modal-body">
        <div className="form-grid">
          <div className="form-group form-full">
            <label className="form-label">Title *</label>
            <input className="form-control" value={form.title} onChange={e => set('title', e.target.value)} placeholder="Document title" required />
          </div>
          <div className="form-group">
            <label className="form-label">Type</label>
            <select className="form-control" value={form.type} onChange={e => set('type', e.target.value)}>
              {['Policy','Procedure','Evidence','Report','Certificate','Contract','Other'].map(t => <option key={t}>{t}</option>)}
            </select>
          </div>
          <div className="form-group">
            <label className="form-label">Status</label>
            <select className="form-control" value={form.status} onChange={e => set('status', e.target.value)}>
              {['Current','Outdated','Under Review','Archived'].map(s => <option key={s}>{s}</option>)}
            </select>
          </div>
          <div className="form-group">
            <label className="form-label">Version</label>
            <input className="form-control" value={form.version} onChange={e => set('version', e.target.value)} placeholder="1.0" />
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
            <label className="form-label">Expiry Date</label>
            <input type="date" className="form-control" value={form.expiryDate} onChange={e => set('expiryDate', e.target.value)} />
          </div>
          <div className="form-group">
            <label className="form-label">Review Date</label>
            <input type="date" className="form-control" value={form.reviewDate} onChange={e => set('reviewDate', e.target.value)} />
          </div>
          <div className="form-group form-full">
            <label className="form-label">Tags (comma-separated)</label>
            <input className="form-control" value={form.tags} onChange={e => set('tags', e.target.value)} placeholder="policy, gdpr, privacy" />
          </div>
          <div className="form-group form-full">
            <label className="form-label">Notes</label>
            <textarea className="form-control" value={form.notes} onChange={e => set('notes', e.target.value)} />
          </div>
        </div>
      </div>
      <div className="modal-footer">
        <button type="button" className="btn btn-secondary" onClick={onCancel}>Cancel</button>
        <button type="submit" className="btn btn-primary">Save Document</button>
      </div>
    </form>
  );
}

const columns = [
  { key: 'title', label: 'Document', render: item => (
    <div>
      <div style={{ fontWeight: 600 }}>{item.title}</div>
      <div style={{ fontSize: 11, color: 'var(--text-muted)' }}>v{item.version} · {item.source}</div>
    </div>
  )},
  { key: 'type', label: 'Type', render: item => <span style={{ fontSize: 12, color: 'var(--text-secondary)' }}>{item.type}</span> },
  { key: 'status', label: 'Status', badge: true },
  { key: 'owner', label: 'Owner', render: item => <span style={{ fontSize: 13 }}>{item.owner || '—'}</span> },
  { key: 'complianceScore', label: 'Compliance Score', render: item => item.complianceScore !== undefined ? (
    <div style={{ minWidth: 80 }}>
      <div style={{ fontSize: 12, marginBottom: 3 }}>{item.complianceScore}%</div>
      <div className="progress-bar">
        <div className={`progress-fill ${item.complianceScore >= 70 ? 'green' : item.complianceScore >= 40 ? 'yellow' : 'red'}`} style={{ width: `${item.complianceScore}%` }}></div>
      </div>
    </div>
  ) : <span style={{ color: 'var(--text-muted)' }}>—</span>},
  { key: 'expiryDate', label: 'Expires', render: item => {
    if (!item.expiryDate) return <span style={{ color: 'var(--text-muted)' }}>—</span>;
    const d = new Date(item.expiryDate);
    const expired = d < new Date();
    return <span style={{ fontSize: 12, color: expired ? 'var(--red)' : 'var(--text-secondary)' }}>{d.toLocaleDateString()}{expired ? ' ⚠' : ''}</span>;
  }},
];

export default function Documents() {
  return (
    <CrudTable
      title="Documents"
      apiModule={documentsApi}
      columns={columns}
      FormComponent={DocumentForm}
      filterOptions={['Current','Outdated','Under Review','Archived']}
    />
  );
}

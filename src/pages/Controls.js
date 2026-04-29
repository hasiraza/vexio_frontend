import React, { useState, useEffect } from 'react';
import CrudTable from '../components/CrudTable';
import { controlsApi, requirementsApi } from '../utils/api';
import StatusBadge from '../components/StatusBadge';

function ControlForm({ initialData, onSave, onCancel }) {
  const [form, setForm] = useState({
    code: '', title: '', description: '', type: 'Preventive',
    status: 'Not Tested', frequency: 'Monthly', owner: '',
    requirement: '', evidence: '', notes: '', effectiveness: 0,
    lastTested: '', nextTestDate: '',
    ...initialData,
    requirement: initialData?.requirement?._id || initialData?.requirement || '',
    lastTested: initialData?.lastTested ? initialData.lastTested.slice(0, 10) : '',
    nextTestDate: initialData?.nextTestDate ? initialData.nextTestDate.slice(0, 10) : '',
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
            <input className="form-control" value={form.code} onChange={e => set('code', e.target.value)} placeholder="CTL-001" required />
          </div>
          <div className="form-group">
            <label className="form-label">Type</label>
            <select className="form-control" value={form.type} onChange={e => set('type', e.target.value)}>
              {['Preventive','Detective','Corrective','Directive'].map(t => <option key={t}>{t}</option>)}
            </select>
          </div>
          <div className="form-group form-full">
            <label className="form-label">Title *</label>
            <input className="form-control" value={form.title} onChange={e => set('title', e.target.value)} placeholder="Control title" required />
          </div>
          <div className="form-group form-full">
            <label className="form-label">Description</label>
            <textarea className="form-control" value={form.description} onChange={e => set('description', e.target.value)} />
          </div>
          <div className="form-group">
            <label className="form-label">Status</label>
            <select className="form-control" value={form.status} onChange={e => set('status', e.target.value)}>
              {['Effective','Partially Effective','Ineffective','Not Tested'].map(s => <option key={s}>{s}</option>)}
            </select>
          </div>
          <div className="form-group">
            <label className="form-label">Frequency</label>
            <select className="form-control" value={form.frequency} onChange={e => set('frequency', e.target.value)}>
              {['Continuous','Daily','Weekly','Monthly','Quarterly','Annual'].map(f => <option key={f}>{f}</option>)}
            </select>
          </div>
          <div className="form-group">
            <label className="form-label">Owner</label>
            <input className="form-control" value={form.owner} onChange={e => set('owner', e.target.value)} />
          </div>
          <div className="form-group">
            <label className="form-label">Effectiveness (%)</label>
            <input type="number" min="0" max="100" className="form-control" value={form.effectiveness} onChange={e => set('effectiveness', Number(e.target.value))} />
          </div>
          <div className="form-group">
            <label className="form-label">Linked Requirement</label>
            <select className="form-control" value={form.requirement} onChange={e => set('requirement', e.target.value)}>
              <option value="">None</option>
              {requirements.map(r => <option key={r._id} value={r._id}>{r.code} - {r.title}</option>)}
            </select>
          </div>
          <div className="form-group">
            <label className="form-label">Last Tested</label>
            <input type="date" className="form-control" value={form.lastTested} onChange={e => set('lastTested', e.target.value)} />
          </div>
          <div className="form-group">
            <label className="form-label">Next Test Date</label>
            <input type="date" className="form-control" value={form.nextTestDate} onChange={e => set('nextTestDate', e.target.value)} />
          </div>
          <div className="form-group form-full">
            <label className="form-label">Evidence</label>
            <textarea className="form-control" value={form.evidence} onChange={e => set('evidence', e.target.value)} placeholder="Evidence of control operation..." />
          </div>
        </div>
      </div>
      <div className="modal-footer">
        <button type="button" className="btn btn-secondary" onClick={onCancel}>Cancel</button>
        <button type="submit" className="btn btn-primary">Save Control</button>
      </div>
    </form>
  );
}

const columns = [
  { key: 'code', label: 'Code', mono: true },
  { key: 'title', label: 'Title', render: item => <div><div style={{ fontWeight: 600 }}>{item.title}</div><div style={{ fontSize: 11, color: 'var(--text-muted)' }}>{item.type}</div></div> },
  { key: 'status', label: 'Status', badge: true },
  { key: 'frequency', label: 'Frequency', render: item => <span style={{ fontSize: 12, color: 'var(--text-secondary)' }}>{item.frequency}</span> },
  { key: 'owner', label: 'Owner', render: item => <span style={{ fontSize: 13 }}>{item.owner || '—'}</span> },
  { key: 'effectiveness', label: 'Effectiveness', render: item => (
    <div style={{ minWidth: 100 }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 4, fontSize: 12 }}>
        <span>{item.effectiveness}%</span>
      </div>
      <div className="progress-bar">
        <div className={`progress-fill ${item.effectiveness >= 70 ? 'green' : item.effectiveness >= 40 ? 'yellow' : 'red'}`} style={{ width: `${item.effectiveness}%` }}></div>
      </div>
    </div>
  )},
  { key: 'requirement', label: 'Requirement', render: item => item.requirement ? <span style={{ fontSize: 12, color: 'var(--accent)' }}>{item.requirement.code || '—'}</span> : <span style={{ color: 'var(--text-muted)' }}>—</span> },
];

export default function Controls() {
  return (
    <CrudTable
      title="Controls"
      apiModule={controlsApi}
      columns={columns}
      FormComponent={ControlForm}
      filterOptions={['Effective','Partially Effective','Ineffective','Not Tested']}
    />
  );
}

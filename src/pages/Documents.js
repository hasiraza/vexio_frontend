import React, { useState, useEffect, useCallback, useRef } from 'react';
import toast from 'react-hot-toast';
import { documentsApi, requirementsApi } from '../utils/api';
import StatusBadge from '../components/StatusBadge';

const API_BASE = process.env.REACT_APP_API_URL || 'http://localhost:5000/api';

// ── File type icons ────────────────────────────────────────────
function fileIcon(name = '') {
  const ext = name.split('.').pop().toLowerCase();
  const icons = {
    pdf: '📕', doc: '📘', docx: '📘',
    xls: '📗', xlsx: '📗', csv: '📗',
    ppt: '📙', pptx: '📙',
    png: '🖼️', jpg: '🖼️', jpeg: '🖼️', gif: '🖼️',
    txt: '📄', zip: '🗜️', rar: '🗜️',
  };
  return icons[ext] || '📎';
}

function formatBytes(bytes) {
  if (!bytes) return '—';
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

// ── Upload Zone Component ──────────────────────────────────────
function UploadZone({ onUploaded }) {
  const [drag, setDrag] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [progress, setProgress] = useState(0);
  const [showForm, setShowForm] = useState(false);
  const [file, setFile] = useState(null);
  const [requirements, setRequirements] = useState([]);
  const fileRef = useRef();

  const [meta, setMeta] = useState({
    title: '', type: 'Evidence', status: 'Current',
    version: '1.0', owner: '', requirement: '',
    expiryDate: '', reviewDate: '', notes: '', tags: '',
  });

  useEffect(() => {
    requirementsApi.getAll({ limit: 200 })
      .then(r => setRequirements(r.data || []))
      .catch(() => {});
  }, []);

  const pickFile = (f) => {
    if (!f) return;
    setFile(f);
    setMeta(m => ({ ...m, title: m.title || f.name.replace(/\.[^.]+$/, '') }));
    setShowForm(true);
  };

  const handleDrop = (e) => {
    e.preventDefault();
    setDrag(false);
    pickFile(e.dataTransfer.files[0]);
  };

  const handleUpload = async (e) => {
    e.preventDefault();
    if (!file) return;
    setUploading(true);
    setProgress(0);

    const formData = new FormData();
    formData.append('file', file);
    Object.entries(meta).forEach(([k, v]) => { if (v) formData.append(k, v); });

    try {
      await new Promise((resolve, reject) => {
        const xhr = new XMLHttpRequest();
        xhr.upload.onprogress = (e) => {
          if (e.lengthComputable) setProgress(Math.round((e.loaded / e.total) * 100));
        };
        xhr.onload = () => {
          try {
            const d = JSON.parse(xhr.responseText);
            if (!xhr.ok && d.error) reject(new Error(d.error));
            else resolve(d);
          } catch { reject(new Error('Upload failed')); }
        };
        xhr.onerror = () => reject(new Error('Network error'));
        xhr.open('POST', `${API_BASE}/documents/upload`);
        xhr.send(formData);
      });

      toast.success(`"${file.name}" uploaded successfully!`);
      setShowForm(false);
      setFile(null);
      setMeta({ title: '', type: 'Evidence', status: 'Current', version: '1.0', owner: '', requirement: '', expiryDate: '', reviewDate: '', notes: '', tags: '' });
      onUploaded();
    } catch (err) {
      toast.error(err.message);
    } finally {
      setUploading(false);
      setProgress(0);
    }
  };

  const set = (k, v) => setMeta(m => ({ ...m, [k]: v }));

  return (
    <div style={{ marginBottom: 24 }}>
      {!showForm ? (
        <div
          className={`upload-zone ${drag ? 'drag-over' : ''}`}
          style={{ padding: 36, cursor: 'pointer' }}
          onClick={() => fileRef.current?.click()}
          onDragOver={e => { e.preventDefault(); setDrag(true); }}
          onDragLeave={() => setDrag(false)}
          onDrop={handleDrop}
        >
          <input
            ref={fileRef} type="file"
            accept=".pdf,.doc,.docx,.xls,.xlsx,.ppt,.pptx,.txt,.csv,.png,.jpg,.jpeg,.gif,.zip"
            onChange={e => pickFile(e.target.files[0])}
            style={{ display: 'none' }}
          />
          <div style={{ fontSize: 40, marginBottom: 12 }}>📁</div>
          <h3 style={{ fontSize: 15, fontWeight: 700, marginBottom: 8 }}>
            Drop a file here or click to browse
          </h3>
          <p style={{ color: 'var(--text-secondary)', fontSize: 13 }}>
            PDF, Word, Excel, PowerPoint, Images, CSV, ZIP · Max 25MB
          </p>
          <button
            className="btn btn-primary"
            style={{ marginTop: 16 }}
            onClick={e => { e.stopPropagation(); fileRef.current?.click(); }}
          >
            📎 Choose File
          </button>
        </div>
      ) : (
        <div className="card">
          {/* Header */}
          <div className="card-header">
            <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
              <span style={{ fontSize: 28 }}>{fileIcon(file?.name)}</span>
              <div>
                <div className="card-title">Upload Document</div>
                <div style={{ fontSize: 12, color: 'var(--text-secondary)', marginTop: 2 }}>
                  {file?.name} · {formatBytes(file?.size)}
                </div>
              </div>
            </div>
            <button className="close-btn" onClick={() => { setShowForm(false); setFile(null); }}>✕</button>
          </div>

          {/* Progress bar while uploading */}
          {uploading && (
            <div style={{ padding: '0 20px' }}>
              <div className="progress-bar" style={{ height: 6, margin: '12px 0' }}>
                <div className="progress-fill blue" style={{ width: `${progress}%` }} />
              </div>
              <div style={{ fontSize: 12, color: 'var(--text-secondary)', textAlign: 'center', paddingBottom: 8 }}>
                Uploading… {progress}%
              </div>
            </div>
          )}

          <form onSubmit={handleUpload}>
            <div className="card-body">
              <div className="form-grid">
                {/* Title */}
                <div className="form-group form-full">
                  <label className="form-label">Document Title *</label>
                  <input
                    className="form-control"
                    value={meta.title}
                    onChange={e => set('title', e.target.value)}
                    placeholder="Document title"
                    required
                  />
                </div>

                {/* Type */}
                <div className="form-group">
                  <label className="form-label">Type</label>
                  <select className="form-control" value={meta.type} onChange={e => set('type', e.target.value)}>
                    {['Policy', 'Procedure', 'Evidence', 'Report', 'Certificate', 'Contract', 'Other'].map(t => (
                      <option key={t}>{t}</option>
                    ))}
                  </select>
                </div>

                {/* Status */}
                <div className="form-group">
                  <label className="form-label">Status</label>
                  <select className="form-control" value={meta.status} onChange={e => set('status', e.target.value)}>
                    {['Current', 'Outdated', 'Under Review', 'Archived'].map(s => (
                      <option key={s}>{s}</option>
                    ))}
                  </select>
                </div>

                {/* Version */}
                <div className="form-group">
                  <label className="form-label">Version</label>
                  <input className="form-control" value={meta.version} onChange={e => set('version', e.target.value)} placeholder="1.0" />
                </div>

                {/* Owner */}
                <div className="form-group">
                  <label className="form-label">Owner</label>
                  <input className="form-control" value={meta.owner} onChange={e => set('owner', e.target.value)} placeholder="e.g. CISO, DPO" />
                </div>

                {/* Linked Requirement */}
                <div className="form-group">
                  <label className="form-label">Linked Requirement</label>
                  <select className="form-control" value={meta.requirement} onChange={e => set('requirement', e.target.value)}>
                    <option value="">None</option>
                    {requirements.map(r => (
                      <option key={r._id} value={r._id}>{r.code} – {r.title}</option>
                    ))}
                  </select>
                </div>

                {/* Expiry Date */}
                <div className="form-group">
                  <label className="form-label">Expiry Date</label>
                  <input type="date" className="form-control" value={meta.expiryDate} onChange={e => set('expiryDate', e.target.value)} />
                </div>

                {/* Review Date */}
                <div className="form-group">
                  <label className="form-label">Review Date</label>
                  <input type="date" className="form-control" value={meta.reviewDate} onChange={e => set('reviewDate', e.target.value)} />
                </div>

                {/* Tags */}
                <div className="form-group form-full">
                  <label className="form-label">Tags (comma-separated)</label>
                  <input className="form-control" value={meta.tags} onChange={e => set('tags', e.target.value)} placeholder="policy, gdpr, evidence" />
                </div>

                {/* Notes */}
                <div className="form-group form-full">
                  <label className="form-label">Notes</label>
                  <textarea className="form-control" value={meta.notes} onChange={e => set('notes', e.target.value)} placeholder="Additional notes about this document..." />
                </div>
              </div>
            </div>

            <div className="modal-footer">
              <button type="button" className="btn btn-secondary" onClick={() => { setShowForm(false); setFile(null); }}>
                Cancel
              </button>
              <button type="submit" className="btn btn-primary" disabled={uploading}>
                {uploading ? `Uploading ${progress}%…` : `⬆️ Upload "${file?.name}"`}
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}

// ── Edit Document Modal ────────────────────────────────────────
function EditModal({ doc, requirements, onSave, onClose }) {
  const [form, setForm] = useState({
    title: doc.title || '',
    type: doc.type || 'Policy',
    status: doc.status || 'Current',
    version: doc.version || '1.0',
    owner: doc.owner || '',
    requirement: doc.requirement?._id || doc.requirement || '',
    expiryDate: doc.expiryDate ? doc.expiryDate.slice(0, 10) : '',
    reviewDate: doc.reviewDate ? doc.reviewDate.slice(0, 10) : '',
    notes: doc.notes || '',
    tags: Array.isArray(doc.tags) ? doc.tags.join(', ') : (doc.tags || ''),
  });
  const set = (k, v) => setForm(f => ({ ...f, [k]: v }));

  const handleSubmit = (e) => {
    e.preventDefault();
    onSave({
      ...form,
      tags: form.tags ? form.tags.split(',').map(t => t.trim()).filter(Boolean) : [],
    });
  };

  return (
    <div className="modal-overlay" onClick={e => e.target === e.currentTarget && onClose()}>
      <div className="modal">
        <div className="modal-header">
          <div className="modal-title">Edit Document</div>
          <button className="close-btn" onClick={onClose}>✕</button>
        </div>
        <form onSubmit={handleSubmit}>
          <div className="modal-body">
            <div className="form-grid">
              <div className="form-group form-full">
                <label className="form-label">Title *</label>
                <input className="form-control" value={form.title} onChange={e => set('title', e.target.value)} required />
              </div>
              <div className="form-group">
                <label className="form-label">Type</label>
                <select className="form-control" value={form.type} onChange={e => set('type', e.target.value)}>
                  {['Policy', 'Procedure', 'Evidence', 'Report', 'Certificate', 'Contract', 'Other'].map(t => <option key={t}>{t}</option>)}
                </select>
              </div>
              <div className="form-group">
                <label className="form-label">Status</label>
                <select className="form-control" value={form.status} onChange={e => set('status', e.target.value)}>
                  {['Current', 'Outdated', 'Under Review', 'Archived'].map(s => <option key={s}>{s}</option>)}
                </select>
              </div>
              <div className="form-group">
                <label className="form-label">Version</label>
                <input className="form-control" value={form.version} onChange={e => set('version', e.target.value)} />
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
                <label className="form-label">Expiry Date</label>
                <input type="date" className="form-control" value={form.expiryDate} onChange={e => set('expiryDate', e.target.value)} />
              </div>
              <div className="form-group">
                <label className="form-label">Review Date</label>
                <input type="date" className="form-control" value={form.reviewDate} onChange={e => set('reviewDate', e.target.value)} />
              </div>
              <div className="form-group form-full">
                <label className="form-label">Tags (comma-separated)</label>
                <input className="form-control" value={form.tags} onChange={e => set('tags', e.target.value)} placeholder="policy, gdpr" />
              </div>
              <div className="form-group form-full">
                <label className="form-label">Notes</label>
                <textarea className="form-control" value={form.notes} onChange={e => set('notes', e.target.value)} />
              </div>
            </div>
          </div>
          <div className="modal-footer">
            <button type="button" className="btn btn-secondary" onClick={onClose}>Cancel</button>
            <button type="submit" className="btn btn-primary">Save Changes</button>
          </div>
        </form>
      </div>
    </div>
  );
}

// ── Document Card (grid view) ──────────────────────────────────
function DocCard({ doc, onEdit, onDelete, onDownload }) {
  const expired = doc.expiryDate && new Date(doc.expiryDate) < new Date();

  return (
    <div className="card" style={{ display: 'flex', flexDirection: 'column', gap: 0 }}>
      {/* Top colour strip */}
      <div style={{
        height: 4, borderRadius: '12px 12px 0 0',
        background: doc.status === 'Current'
          ? 'linear-gradient(90deg,var(--green),#86efac)'
          : doc.status === 'Outdated'
            ? 'linear-gradient(90deg,var(--red),#fca5a5)'
            : 'linear-gradient(90deg,var(--yellow),#fcd34d)',
      }} />

      <div className="card-body" style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: 10 }}>
        {/* Icon + title */}
        <div style={{ display: 'flex', alignItems: 'flex-start', gap: 10 }}>
          <span style={{ fontSize: 32, lineHeight: 1 }}>{fileIcon(doc.fileName || doc.title)}</span>
          <div style={{ flex: 1, minWidth: 0 }}>
            <div style={{ fontWeight: 700, fontSize: 14, wordBreak: 'break-word', lineHeight: 1.3 }}>{doc.title}</div>
            {doc.fileName && (
              <div style={{ fontSize: 11, color: 'var(--text-muted)', marginTop: 2, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                {doc.fileName}
              </div>
            )}
          </div>
        </div>

        {/* Badges */}
        <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
          <StatusBadge value={doc.status} size="sm" />
          <span className="badge badge-blue" style={{ fontSize: 10 }}>{doc.type}</span>
          {doc.source === 'PDF Upload' && (
            <span className="badge badge-purple" style={{ fontSize: 10 }}>Uploaded</span>
          )}
        </div>

        {/* Metadata rows */}
        <div style={{ fontSize: 12, color: 'var(--text-secondary)', display: 'flex', flexDirection: 'column', gap: 4 }}>
          {doc.version && (
            <div style={{ display: 'flex', justifyContent: 'space-between' }}>
              <span style={{ color: 'var(--text-muted)' }}>Version</span>
              <span style={{ fontWeight: 600 }}>v{doc.version}</span>
            </div>
          )}
          {doc.owner && (
            <div style={{ display: 'flex', justifyContent: 'space-between' }}>
              <span style={{ color: 'var(--text-muted)' }}>Owner</span>
              <span>{doc.owner}</span>
            </div>
          )}
          {doc.fileSize && (
            <div style={{ display: 'flex', justifyContent: 'space-between' }}>
              <span style={{ color: 'var(--text-muted)' }}>Size</span>
              <span>{formatBytes(doc.fileSize)}</span>
            </div>
          )}
          {doc.expiryDate && (
            <div style={{ display: 'flex', justifyContent: 'space-between' }}>
              <span style={{ color: 'var(--text-muted)' }}>Expires</span>
              <span style={{ color: expired ? 'var(--red)' : 'inherit', fontWeight: expired ? 700 : 400 }}>
                {new Date(doc.expiryDate).toLocaleDateString()}{expired ? ' ⚠' : ''}
              </span>
            </div>
          )}
          {doc.requirement && (
            <div style={{ display: 'flex', justifyContent: 'space-between' }}>
              <span style={{ color: 'var(--text-muted)' }}>Requirement</span>
              <span style={{ color: 'var(--accent)', fontSize: 11 }}>{doc.requirement.code || '—'}</span>
            </div>
          )}
        </div>

        {/* Compliance score */}
        {doc.complianceScore != null && (
          <div>
            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 11, marginBottom: 4 }}>
              <span style={{ color: 'var(--text-muted)' }}>Compliance</span>
              <span style={{ fontWeight: 700, color: doc.complianceScore >= 70 ? 'var(--green)' : doc.complianceScore >= 40 ? 'var(--yellow)' : 'var(--red)' }}>
                {doc.complianceScore}%
              </span>
            </div>
            <div className="progress-bar">
              <div
                className={`progress-fill ${doc.complianceScore >= 70 ? 'green' : doc.complianceScore >= 40 ? 'yellow' : 'red'}`}
                style={{ width: `${doc.complianceScore}%` }}
              />
            </div>
          </div>
        )}

        {/* Tags */}
        {doc.tags?.length > 0 && (
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 4 }}>
            {doc.tags.slice(0, 4).map((tag, i) => (
              <span key={i} style={{
                background: 'var(--accent-glow)', color: 'var(--accent)',
                fontSize: 10, padding: '2px 7px', borderRadius: 8,
                border: '1px solid rgba(59,130,246,0.2)',
              }}>{tag}</span>
            ))}
          </div>
        )}
      </div>

      {/* Action buttons */}
      <div style={{
        padding: '10px 16px', borderTop: '1px solid var(--border-subtle)',
        display: 'flex', gap: 6,
      }}>
        {doc.fileName && (
          <button
            className="btn btn-secondary btn-sm"
            style={{ flex: 1 }}
            onClick={() => onDownload(doc)}
            title="Download file"
          >
            ⬇️ Download
          </button>
        )}
        <button className="btn btn-secondary btn-sm" onClick={() => onEdit(doc)} title="Edit metadata">
          ✏️
        </button>
        <button className="btn btn-danger btn-sm" onClick={() => onDelete(doc._id)} title="Delete">
          🗑️
        </button>
      </div>
    </div>
  );
}

// ── Main Documents Page ────────────────────────────────────────
export default function Documents() {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [filter, setFilter] = useState('');
  const [viewMode, setViewMode] = useState('grid'); // 'grid' | 'table'
  const [editDoc, setEditDoc] = useState(null);
  const [requirements, setRequirements] = useState([]);
  const [total, setTotal] = useState(0);
  const [showManualForm, setShowManualForm] = useState(false);
  const [manualForm, setManualForm] = useState({
    title: '', type: 'Policy', status: 'Current', version: '1.0',
    owner: '', requirement: '', expiryDate: '', reviewDate: '', notes: '', tags: '',
  });

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const p = new URLSearchParams({ limit: 100 });
      if (search) p.set('search', search);
      if (filter) p.set('status', filter);
      const r = await documentsApi.getAll(Object.fromEntries(p));
      setItems(r.data || []);
      setTotal(r.total || 0);
    } catch (err) {
      toast.error('Failed to load documents');
    } finally {
      setLoading(false);
    }
  }, [search, filter]);

  useEffect(() => { load(); }, [load]);

  useEffect(() => {
    requirementsApi.getAll({ limit: 200 })
      .then(r => setRequirements(r.data || []))
      .catch(() => {});
  }, []);

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this document and its file?')) return;
    try {
      await documentsApi.delete(id);
      toast.success('Document deleted');
      load();
    } catch (err) {
      toast.error(err.message);
    }
  };

  const handleEdit = async (data) => {
    try {
      await documentsApi.update(editDoc._id, data);
      toast.success('Document updated');
      setEditDoc(null);
      load();
    } catch (err) {
      toast.error(err.message);
    }
  };

  const handleDownload = (doc) => {
    window.open(`${API_BASE}/documents/${doc._id}/download`, '_blank');
  };

  const handleManualCreate = async (e) => {
    e.preventDefault();
    try {
      await documentsApi.create({
        ...manualForm,
        tags: manualForm.tags ? manualForm.tags.split(',').map(t => t.trim()).filter(Boolean) : [],
      });
      toast.success('Document record created');
      setShowManualForm(false);
      setManualForm({ title: '', type: 'Policy', status: 'Current', version: '1.0', owner: '', requirement: '', expiryDate: '', reviewDate: '', notes: '', tags: '' });
      load();
    } catch (err) {
      toast.error(err.message);
    }
  };

  const setMF = (k, v) => setManualForm(f => ({ ...f, [k]: v }));

  const statusStats = {
    current: items.filter(d => d.status === 'Current').length,
    outdated: items.filter(d => d.status === 'Outdated').length,
    review: items.filter(d => d.status === 'Under Review').length,
    uploaded: items.filter(d => d.fileName).length,
  };

  return (
    <div>
      {/* Stats strip */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4,1fr)', gap: 12, marginBottom: 20 }}>
        {[
          { label: 'Total Documents', value: total, color: 'var(--accent)' },
          { label: 'Current', value: statusStats.current, color: 'var(--green)' },
          { label: 'Outdated', value: statusStats.outdated, color: 'var(--red)' },
          { label: 'With File', value: statusStats.uploaded, color: 'var(--purple)' },
        ].map(s => (
          <div key={s.label} className="card card-body" style={{ borderTop: `3px solid ${s.color}`, padding: '12px 16px' }}>
            <div style={{ fontSize: 22, fontWeight: 800, color: s.color }}>{s.value}</div>
            <div style={{ fontSize: 11, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '.5px', marginTop: 3 }}>{s.label}</div>
          </div>
        ))}
      </div>

      {/* Upload Zone */}
      <UploadZone onUploaded={load} />

      {/* Toolbar */}
      <div className="search-bar">
        <div className="search-input-wrap">
          <span className="search-icon">🔍</span>
          <input
            className="form-control"
            placeholder="Search documents…"
            value={search}
            onChange={e => setSearch(e.target.value)}
          />
        </div>
        <select
          className="form-control"
          style={{ width: 'auto', minWidth: 150 }}
          value={filter}
          onChange={e => setFilter(e.target.value)}
        >
          <option value="">All Statuses</option>
          {['Current', 'Outdated', 'Under Review', 'Archived'].map(s => (
            <option key={s}>{s}</option>
          ))}
        </select>

        {/* View toggle */}
        <div style={{ display: 'flex', background: 'var(--bg-secondary)', border: '1px solid var(--border)', borderRadius: 8, overflow: 'hidden' }}>
          {[['grid', '⊞ Grid'], ['table', '≡ Table']].map(([mode, label]) => (
            <button
              key={mode}
              className={`btn ${viewMode === mode ? 'btn-primary' : 'btn-secondary'}`}
              style={{ borderRadius: 0, border: 'none', padding: '7px 14px' }}
              onClick={() => setViewMode(mode)}
            >
              {label}
            </button>
          ))}
        </div>

        <button className="btn btn-secondary" onClick={() => setShowManualForm(true)}>
          + Add Record
        </button>
      </div>

      <div style={{ fontSize: 11, color: 'var(--text-muted)', marginBottom: 14 }}>
        {total} document{total !== 1 ? 's' : ''}
      </div>

      {/* Content */}
      {loading ? (
        <div className="loading-overlay"><div className="spinner"></div></div>
      ) : items.length === 0 ? (
        <div className="card">
          <div className="empty-state">
            <div className="empty-icon">📁</div>
            <h3>No Documents Yet</h3>
            <p>Upload a file above or click "Add Record" to create a manual entry.</p>
          </div>
        </div>
      ) : viewMode === 'grid' ? (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill,minmax(280px,1fr))', gap: 16 }}>
          {items.map(doc => (
            <DocCard
              key={doc._id}
              doc={doc}
              onEdit={setEditDoc}
              onDelete={handleDelete}
              onDownload={handleDownload}
            />
          ))}
        </div>
      ) : (
        <div className="card">
          <div className="table-wrapper">
            <table>
              <thead>
                <tr>
                  <th>Document</th>
                  <th>Type</th>
                  <th>Status</th>
                  <th>Owner</th>
                  <th>Version</th>
                  <th>File</th>
                  <th>Expires</th>
                  <th>Req.</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {items.map(doc => {
                  const expired = doc.expiryDate && new Date(doc.expiryDate) < new Date();
                  return (
                    <tr key={doc._id}>
                      <td>
                        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                          <span>{fileIcon(doc.fileName || doc.title)}</span>
                          <div>
                            <div style={{ fontWeight: 600, fontSize: 13 }}>{doc.title}</div>
                            {doc.fileName && (
                              <div style={{ fontSize: 10, color: 'var(--text-muted)' }}>{doc.fileName}</div>
                            )}
                          </div>
                        </div>
                      </td>
                      <td><span style={{ fontSize: 12, color: 'var(--text-secondary)' }}>{doc.type}</span></td>
                      <td><StatusBadge value={doc.status} size="sm" /></td>
                      <td><span style={{ fontSize: 13 }}>{doc.owner || '—'}</span></td>
                      <td><span style={{ fontSize: 12, color: 'var(--text-secondary)' }}>v{doc.version}</span></td>
                      <td>
                        {doc.fileName
                          ? <span style={{ fontSize: 11, color: 'var(--green)' }}>📎 {formatBytes(doc.fileSize)}</span>
                          : <span style={{ fontSize: 11, color: 'var(--text-muted)' }}>No file</span>}
                      </td>
                      <td>
                        {doc.expiryDate
                          ? <span style={{ fontSize: 11, color: expired ? 'var(--red)' : 'var(--text-secondary)', fontWeight: expired ? 700 : 400 }}>
                              {new Date(doc.expiryDate).toLocaleDateString()}{expired ? ' ⚠' : ''}
                            </span>
                          : <span style={{ color: 'var(--text-muted)' }}>—</span>}
                      </td>
                      <td>
                        {doc.requirement
                          ? <span style={{ fontSize: 11, color: 'var(--accent)' }}>{doc.requirement.code}</span>
                          : <span style={{ color: 'var(--text-muted)' }}>—</span>}
                      </td>
                      <td>
                        <div className="table-actions">
                          {doc.fileName && (
                            <button className="btn btn-secondary btn-sm" onClick={() => handleDownload(doc)} title="Download">⬇️</button>
                          )}
                          <button className="btn btn-secondary btn-sm" onClick={() => setEditDoc(doc)}>Edit</button>
                          <button className="btn btn-danger btn-sm" onClick={() => handleDelete(doc._id)}>Del</button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Edit Modal */}
      {editDoc && (
        <EditModal
          doc={editDoc}
          requirements={requirements}
          onSave={handleEdit}
          onClose={() => setEditDoc(null)}
        />
      )}

      {/* Manual Add Modal */}
      {showManualForm && (
        <div className="modal-overlay" onClick={e => e.target === e.currentTarget && setShowManualForm(false)}>
          <div className="modal">
            <div className="modal-header">
              <div className="modal-title">Add Document Record</div>
              <button className="close-btn" onClick={() => setShowManualForm(false)}>✕</button>
            </div>
            <form onSubmit={handleManualCreate}>
              <div className="modal-body">
                <div style={{ fontSize: 12, color: 'var(--text-secondary)', marginBottom: 14, padding: '8px 12px', background: 'var(--accent-glow)', borderRadius: 8, border: '1px solid rgba(59,130,246,0.2)' }}>
                  ℹ️ This creates a metadata record without a file. To attach a file, use the upload zone above.
                </div>
                <div className="form-grid">
                  <div className="form-group form-full">
                    <label className="form-label">Title *</label>
                    <input className="form-control" value={manualForm.title} onChange={e => setMF('title', e.target.value)} placeholder="Document title" required />
                  </div>
                  <div className="form-group">
                    <label className="form-label">Type</label>
                    <select className="form-control" value={manualForm.type} onChange={e => setMF('type', e.target.value)}>
                      {['Policy', 'Procedure', 'Evidence', 'Report', 'Certificate', 'Contract', 'Other'].map(t => <option key={t}>{t}</option>)}
                    </select>
                  </div>
                  <div className="form-group">
                    <label className="form-label">Status</label>
                    <select className="form-control" value={manualForm.status} onChange={e => setMF('status', e.target.value)}>
                      {['Current', 'Outdated', 'Under Review', 'Archived'].map(s => <option key={s}>{s}</option>)}
                    </select>
                  </div>
                  <div className="form-group">
                    <label className="form-label">Version</label>
                    <input className="form-control" value={manualForm.version} onChange={e => setMF('version', e.target.value)} placeholder="1.0" />
                  </div>
                  <div className="form-group">
                    <label className="form-label">Owner</label>
                    <input className="form-control" value={manualForm.owner} onChange={e => setMF('owner', e.target.value)} />
                  </div>
                  <div className="form-group">
                    <label className="form-label">Linked Requirement</label>
                    <select className="form-control" value={manualForm.requirement} onChange={e => setMF('requirement', e.target.value)}>
                      <option value="">None</option>
                      {requirements.map(r => <option key={r._id} value={r._id}>{r.code} – {r.title}</option>)}
                    </select>
                  </div>
                  <div className="form-group">
                    <label className="form-label">Expiry Date</label>
                    <input type="date" className="form-control" value={manualForm.expiryDate} onChange={e => setMF('expiryDate', e.target.value)} />
                  </div>
                  <div className="form-group">
                    <label className="form-label">Review Date</label>
                    <input type="date" className="form-control" value={manualForm.reviewDate} onChange={e => setMF('reviewDate', e.target.value)} />
                  </div>
                  <div className="form-group form-full">
                    <label className="form-label">Tags</label>
                    <input className="form-control" value={manualForm.tags} onChange={e => setMF('tags', e.target.value)} placeholder="policy, gdpr, evidence" />
                  </div>
                  <div className="form-group form-full">
                    <label className="form-label">Notes</label>
                    <textarea className="form-control" value={manualForm.notes} onChange={e => setMF('notes', e.target.value)} />
                  </div>
                </div>
              </div>
              <div className="modal-footer">
                <button type="button" className="btn btn-secondary" onClick={() => setShowManualForm(false)}>Cancel</button>
                <button type="submit" className="btn btn-primary">Create Record</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
import React, { useState, useEffect, useCallback } from 'react';
import toast from 'react-hot-toast';
import StatusBadge from './StatusBadge';

export default function CrudTable({ 
  title, 
  apiModule, 
  columns, 
  FormComponent,
  defaultValues = {},
  filterOptions = [],
  extraActions,
}) {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [editItem, setEditItem] = useState(null);
  const [search, setSearch] = useState('');
  const [filter, setFilter] = useState('');
  const [total, setTotal] = useState(0);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const res = await apiModule.getAll({ search, status: filter });
      setItems(res.data || []);
      setTotal(res.total || 0);
    } catch (err) {
      toast.error('Failed to load data');
    } finally {
      setLoading(false);
    }
  }, [apiModule, search, filter]);

  useEffect(() => { load(); }, [load]);

  const handleSave = async (data) => {
    try {
      if (editItem) {
        await apiModule.update(editItem._id, data);
        toast.success('Updated successfully');
      } else {
        await apiModule.create(data);
        toast.success('Created successfully');
      }
      setShowModal(false);
      setEditItem(null);
      load();
    } catch (err) {
      toast.error(err.message);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Are you sure you want to delete this item?')) return;
    try {
      await apiModule.delete(id);
      toast.success('Deleted successfully');
      load();
    } catch (err) {
      toast.error(err.message);
    }
  };

  const openCreate = () => { setEditItem(null); setShowModal(true); };
  const openEdit = (item) => { setEditItem(item); setShowModal(true); };

  return (
    <div>
      {/* Search Bar */}
      <div className="search-bar">
        <div className="search-input-wrap">
          <span className="search-icon">🔍</span>
          <input
            className="form-control"
            placeholder={`Search ${title.toLowerCase()}...`}
            value={search}
            onChange={e => setSearch(e.target.value)}
          />
        </div>
        {filterOptions.length > 0 && (
          <select className="form-control" style={{ width: 'auto', minWidth: 160 }} value={filter} onChange={e => setFilter(e.target.value)}>
            <option value="">All Statuses</option>
            {filterOptions.map(o => <option key={o} value={o}>{o}</option>)}
          </select>
        )}
        {extraActions}
        <button className="btn btn-primary" onClick={openCreate}>
          + Add {title.replace(/s$/, '')}
        </button>
      </div>

      {/* Total count */}
      <div style={{ fontSize: 12, color: 'var(--text-muted)', marginBottom: 12 }}>
        {total} record{total !== 1 ? 's' : ''} found
      </div>

      {/* Table */}
      <div className="card">
        <div className="table-wrapper">
          {loading ? (
            <div className="loading-overlay"><div className="spinner"></div></div>
          ) : items.length === 0 ? (
            <div className="empty-state">
              <div className="empty-icon">📋</div>
              <h3>No {title} Found</h3>
              <p>Create your first {title.toLowerCase().replace(/s$/, '')} to get started.</p>
            </div>
          ) : (
            <table>
              <thead>
                <tr>
                  {columns.map(col => (
                    <th key={col.key}>{col.label}</th>
                  ))}
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {items.map(item => (
                  <tr key={item._id}>
                    {columns.map(col => (
                      <td key={col.key}>
                        {col.render ? col.render(item) : (
                          col.badge ? <StatusBadge value={item[col.key]} /> :
                          col.mono ? <code className="mono" style={{ fontSize: 12, color: 'var(--accent)' }}>{item[col.key]}</code> :
                          <span>{item[col.key] || '—'}</span>
                        )}
                      </td>
                    ))}
                    <td>
                      <div className="table-actions">
                        <button className="btn btn-secondary btn-sm" onClick={() => openEdit(item)}>Edit</button>
                        <button className="btn btn-danger btn-sm" onClick={() => handleDelete(item._id)}>Del</button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </div>

      {/* Modal */}
      {showModal && FormComponent && (
        <div className="modal-overlay" onClick={e => e.target === e.currentTarget && setShowModal(false)}>
          <div className="modal">
            <div className="modal-header">
              <div className="modal-title">{editItem ? `Edit ${title.replace(/s$/, '')}` : `New ${title.replace(/s$/, '')}`}</div>
              <button className="close-btn" onClick={() => setShowModal(false)}>✕</button>
            </div>
            <FormComponent
              initialData={editItem || defaultValues}
              onSave={handleSave}
              onCancel={() => setShowModal(false)}
            />
          </div>
        </div>
      )}
    </div>
  );
}

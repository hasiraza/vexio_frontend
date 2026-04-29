import React, { useState, useRef } from 'react';
import { pdfApi } from '../utils/api';
import toast from 'react-hot-toast';

const severityColor = { High: 'var(--red)', Medium: 'var(--yellow)', Low: 'var(--green)' };
const suggestionIcon = { issue: '🚨', warning: '⚠️', documentation: '📄', risk: '⚡', dates: '📅', positive: '✅' };

function AnalysisSummaryCard({ label, value, color }) {
  return (
    <div style={{
      background: 'var(--bg-secondary)', border: `1px solid var(--border-subtle)`,
      borderRadius: 10, padding: '14px 18px', textAlign: 'center',
      borderTop: `3px solid ${color}`,
    }}>
      <div style={{ fontSize: 28, fontWeight: 800, color }}>{value}</div>
      <div style={{ fontSize: 11, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.5px', marginTop: 4 }}>{label}</div>
    </div>
  );
}

export default function PDFAnalysis() {
  const [dragging, setDragging] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [progress, setProgress] = useState(0);
  const [result, setResult] = useState(null);
  const [activeTab, setActiveTab] = useState('summary');
  const [saving, setSaving] = useState(false);
  const fileInputRef = useRef();

  const handleFile = async (file) => {
    if (!file) return;
    const allowed = ['application/pdf', 'image/png', 'image/jpeg', 'image/tiff'];
    if (!allowed.includes(file.type) && !file.name.match(/\.(pdf|png|jpg|jpeg|tiff)$/i)) {
      toast.error('Please upload a PDF or image file');
      return;
    }

    setUploading(true);
    setProgress(0);
    setResult(null);

    const formData = new FormData();
    formData.append('pdf', file);

    try {
      const res = await pdfApi.upload(formData, setProgress);
      setResult(res);
      toast.success(`Analysis complete! Extracted ${res.textLength} characters from ${res.pages} page(s).`);
    } catch (err) {
      toast.error(err.message || 'Failed to process file');
    } finally {
      setUploading(false);
      setProgress(0);
    }
  };

  const handleDrop = (e) => {
    e.preventDefault();
    setDragging(false);
    const file = e.dataTransfer.files[0];
    if (file) handleFile(file);
  };

  const handleSaveAsIssues = async () => {
    if (!result) return;
    setSaving(true);
    try {
      const { analysis, documentId } = result;
      const issues = analysis.statuses
        .filter(s => s.status === 'Non-Compliant' || s.status === 'Warning')
        .slice(0, 5)
        .map((s, i) => ({
          title: `PDF Finding: ${s.status} – Line ${s.line}`,
          description: s.text,
          severity: s.status === 'Non-Compliant' ? 'High' : 'Medium',
          status: 'Open',
          category: 'Compliance Gap',
          source: 'PDF Analysis',
        }));

      await pdfApi.saveAnalysis({ documentId, mappings: { issues } });
      toast.success(`Saved ${issues.length} issue(s) from analysis`);
    } catch (err) {
      toast.error(err.message);
    } finally {
      setSaving(false);
    }
  };

  const statusColor = { Compliant: 'var(--green)', 'Non-Compliant': 'var(--red)', Warning: 'var(--yellow)', Pending: 'var(--text-muted)' };

  return (
    <div>
      {/* Upload Zone */}
      <div
        className={`upload-zone ${dragging ? 'drag-over' : ''}`}
        style={{ marginBottom: 28, cursor: uploading ? 'not-allowed' : 'pointer' }}
        onClick={() => !uploading && fileInputRef.current?.click()}
        onDragOver={e => { e.preventDefault(); setDragging(true); }}
        onDragLeave={() => setDragging(false)}
        onDrop={handleDrop}
      >
        <input
          ref={fileInputRef} type="file" accept=".pdf,.png,.jpg,.jpeg,.tiff"
          onChange={e => handleFile(e.target.files[0])} style={{ display: 'none' }}
        />
        {uploading ? (
          <div>
            <div style={{ fontSize: 36, marginBottom: 16 }}>⏳</div>
            <h3 style={{ marginBottom: 8 }}>Analyzing document…</h3>
            <p style={{ marginBottom: 16, color: 'var(--text-secondary)' }}>Extracting compliance data using PDF parsing + OCR fallback</p>
            <div style={{ width: '60%', margin: '0 auto' }}>
              <div className="progress-bar" style={{ height: 8, borderRadius: 4 }}>
                <div className="progress-fill blue" style={{ width: `${progress || 30}%`, transition: 'width 0.4s ease' }}></div>
              </div>
              <div style={{ fontSize: 12, color: 'var(--text-muted)', marginTop: 8 }}>{progress}% uploaded</div>
            </div>
          </div>
        ) : (
          <div>
            <div className="upload-icon">📄</div>
            <h3>Drop a PDF or image here</h3>
            <p style={{ marginTop: 8 }}>Supports PDF, PNG, JPG, TIFF · Max 50MB · OCR fallback for scanned documents</p>
            <button className="btn btn-primary" style={{ marginTop: 18 }} onClick={e => { e.stopPropagation(); fileInputRef.current?.click(); }}>
              Choose File
            </button>
          </div>
        )}
      </div>

      {/* Results */}
      {result && (
        <div>
          {/* Document Info Banner */}
          <div style={{
            background: 'var(--bg-card)', border: '1px solid var(--border-subtle)',
            borderRadius: 12, padding: '16px 20px', marginBottom: 20,
            display: 'flex', alignItems: 'center', gap: 16, flexWrap: 'wrap',
          }}>
            <div style={{ fontSize: 32 }}>📋</div>
            <div style={{ flex: 1 }}>
              <div style={{ fontWeight: 700, fontSize: 16 }}>{result.fileName}</div>
              <div style={{ fontSize: 13, color: 'var(--text-secondary)', marginTop: 2 }}>
                {result.pages} page{result.pages !== 1 ? 's' : ''} · {(result.textLength / 1000).toFixed(1)}k chars · Parsed via <strong>{result.method}</strong>
              </div>
            </div>
            <div style={{
              padding: '10px 18px', borderRadius: 10,
              background: `${statusColor[result.analysis.summary.overallStatus]}20`,
              border: `2px solid ${statusColor[result.analysis.summary.overallStatus]}`,
              textAlign: 'center',
            }}>
              <div style={{ fontSize: 11, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: 1 }}>Overall Status</div>
              <div style={{ fontSize: 18, fontWeight: 800, color: statusColor[result.analysis.summary.overallStatus] }}>
                {result.analysis.summary.overallStatus}
              </div>
            </div>
            <button className="btn btn-primary" onClick={handleSaveAsIssues} disabled={saving}>
              {saving ? 'Saving…' : '💾 Save as Issues'}
            </button>
          </div>

          {/* Summary Cards */}
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill,minmax(140px,1fr))', gap: 12, marginBottom: 24 }}>
            <AnalysisSummaryCard label="Compliance Score" value={`${result.analysis.summary.complianceScore}%`} color={result.analysis.summary.complianceScore >= 70 ? 'var(--green)' : result.analysis.summary.complianceScore >= 40 ? 'var(--yellow)' : 'var(--red)'} />
            <AnalysisSummaryCard label="Compliant Items" value={result.analysis.summary.compliantCount} color="var(--green)" />
            <AnalysisSummaryCard label="Non-Compliant" value={result.analysis.summary.nonCompliantCount} color="var(--red)" />
            <AnalysisSummaryCard label="Warnings" value={result.analysis.summary.warningCount} color="var(--yellow)" />
            <AnalysisSummaryCard label="Risks Mentioned" value={result.analysis.summary.risksMentioned} color="var(--accent)" />
            <AnalysisSummaryCard label="Evidence Found" value={result.analysis.summary.evidenceMentioned} color="var(--purple)" />
            <AnalysisSummaryCard label="Dates Found" value={result.analysis.summary.datesFound} color="var(--cyan)" />
          </div>

          {/* Tabs */}
          <div className="tab-nav">
            {['summary','findings','suggestions','raw'].map(tab => (
              <button key={tab} className={`tab-btn ${activeTab === tab ? 'active' : ''}`} onClick={() => setActiveTab(tab)}>
                {tab === 'summary' ? '📊 Summary' : tab === 'findings' ? '🔍 Findings' : tab === 'suggestions' ? '💡 Suggestions' : '📝 Raw Text'}
              </button>
            ))}
          </div>

          {/* Summary Tab */}
          {activeTab === 'summary' && (
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 20 }}>
              {/* Status Breakdown */}
              <div className="card">
                <div className="card-header"><div className="card-title">Status Breakdown</div></div>
                <div className="card-body">
                  {[
                    { label: 'Compliant', count: result.analysis.summary.compliantCount, color: 'var(--green)' },
                    { label: 'Non-Compliant', count: result.analysis.summary.nonCompliantCount, color: 'var(--red)' },
                    { label: 'Warning', count: result.analysis.summary.warningCount, color: 'var(--yellow)' },
                  ].map(row => (
                    <div key={row.label} style={{ marginBottom: 14 }}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 5, fontSize: 13 }}>
                        <span style={{ color: row.color, fontWeight: 600 }}>{row.label}</span>
                        <span style={{ color: 'var(--text-secondary)' }}>{row.count}</span>
                      </div>
                      <div className="progress-bar">
                        <div style={{
                          height: '100%', borderRadius: 3, background: row.color,
                          width: `${result.analysis.summary.totalStatusMentions > 0 ? (row.count / result.analysis.summary.totalStatusMentions) * 100 : 0}%`,
                          transition: 'width 0.8s ease',
                        }}></div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Key Metrics */}
              <div className="card">
                <div className="card-header"><div className="card-title">Document Insights</div></div>
                <div className="card-body">
                  {[
                    { label: 'Requirements Mentioned', value: result.analysis.summary.requirementsMentioned, icon: '⊞' },
                    { label: 'Risk References', value: result.analysis.summary.risksMentioned, icon: '⚡' },
                    { label: 'Evidence References', value: result.analysis.summary.evidenceMentioned, icon: '📎' },
                    { label: 'Dates Found', value: result.analysis.summary.datesFound, icon: '📅' },
                  ].map(m => (
                    <div key={m.label} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '10px 0', borderBottom: '1px solid var(--border-subtle)' }}>
                      <span style={{ fontSize: 13, color: 'var(--text-secondary)' }}>{m.icon} {m.label}</span>
                      <span style={{ fontWeight: 700, color: 'var(--text-primary)' }}>{m.value}</span>
                    </div>
                  ))}
                  {result.analysis.dates?.length > 0 && (
                    <div style={{ marginTop: 12 }}>
                      <div style={{ fontSize: 11, color: 'var(--text-muted)', textTransform: 'uppercase', marginBottom: 8 }}>Dates Extracted</div>
                      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
                        {result.analysis.dates.slice(0, 8).map((d, i) => (
                          <span key={i} style={{ background: 'var(--accent-glow)', color: 'var(--accent)', padding: '2px 8px', borderRadius: 6, fontSize: 11, border: '1px solid rgba(59,130,246,0.3)' }}>{d}</span>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              </div>
            </div>
          )}

          {/* Findings Tab */}
          {activeTab === 'findings' && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
              {result.analysis.statuses.length === 0 ? (
                <div className="card"><div className="empty-state"><div className="empty-icon">🔍</div><h3>No Status Findings</h3><p>No compliance status keywords were detected in this document.</p></div></div>
              ) : (
                <div className="card">
                  <div className="card-header">
                    <div className="card-title">Compliance Status Findings</div>
                    <span style={{ fontSize: 12, color: 'var(--text-muted)' }}>{result.analysis.statuses.length} found</span>
                  </div>
                  <div className="table-wrapper">
                    <table>
                      <thead><tr><th>Line</th><th>Status</th><th>Context</th></tr></thead>
                      <tbody>
                        {result.analysis.statuses.slice(0, 30).map((s, i) => (
                          <tr key={i}>
                            <td><code className="mono" style={{ fontSize: 11, color: 'var(--text-muted)' }}>{s.line}</code></td>
                            <td>
                              <span className={`badge badge-${s.status === 'Compliant' ? 'green' : s.status === 'Non-Compliant' ? 'red' : 'yellow'}`}>{s.status}</span>
                            </td>
                            <td style={{ fontSize: 12, color: 'var(--text-secondary)', maxWidth: 400 }}>{s.text}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              )}

              {result.analysis.risks.length > 0 && (
                <div className="card">
                  <div className="card-header"><div className="card-title">Risk Mentions</div><span style={{ fontSize: 12, color: 'var(--text-muted)' }}>{result.analysis.risks.length} found</span></div>
                  <div className="table-wrapper">
                    <table>
                      <thead><tr><th>Line</th><th>Context</th></tr></thead>
                      <tbody>
                        {result.analysis.risks.slice(0, 15).map((r, i) => (
                          <tr key={i}>
                            <td><code className="mono" style={{ fontSize: 11, color: 'var(--text-muted)' }}>{r.line}</code></td>
                            <td style={{ fontSize: 12, color: 'var(--text-secondary)', maxWidth: 500 }}>{r.text}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              )}

              {result.analysis.evidence.length > 0 && (
                <div className="card">
                  <div className="card-header"><div className="card-title">Evidence References</div><span style={{ fontSize: 12, color: 'var(--text-muted)' }}>{result.analysis.evidence.length} found</span></div>
                  <div className="table-wrapper">
                    <table>
                      <thead><tr><th>Line</th><th>Context</th></tr></thead>
                      <tbody>
                        {result.analysis.evidence.slice(0, 10).map((e, i) => (
                          <tr key={i}>
                            <td><code className="mono" style={{ fontSize: 11, color: 'var(--text-muted)' }}>{e.line}</code></td>
                            <td style={{ fontSize: 12, color: 'var(--text-secondary)', maxWidth: 500 }}>{e.text}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              )}
            </div>
          )}

          {/* Suggestions Tab */}
          {activeTab === 'suggestions' && (
            <div>
              {result.analysis.suggestions.length === 0 ? (
                <div className="card"><div className="empty-state"><div className="empty-icon">💡</div><h3>No Suggestions</h3><p>The document looks clean with no specific recommendations.</p></div></div>
              ) : (
                <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                  {result.analysis.suggestions.map((s, i) => (
                    <div key={i} className={`alert alert-${s.severity === 'High' ? 'red' : s.severity === 'Medium' ? 'yellow' : s.type === 'positive' ? 'green' : 'blue'}`}
                      style={{ alignItems: 'center', gap: 12, padding: '14px 18px' }}>
                      <span style={{ fontSize: 20 }}>{suggestionIcon[s.type] || '💡'}</span>
                      <div>
                        <div style={{ fontWeight: 700, marginBottom: 2 }}>{s.severity} Priority</div>
                        <div>{s.message}</div>
                      </div>
                    </div>
                  ))}
                  <div className="card card-body" style={{ marginTop: 8 }}>
                    <div style={{ fontWeight: 600, marginBottom: 12 }}>💾 Auto-Mapping Available</div>
                    <p style={{ fontSize: 13, color: 'var(--text-secondary)', marginBottom: 16 }}>
                      Vexio detected <strong>{result.analysis.statuses.filter(s => ['Non-Compliant','Warning'].includes(s.status)).length}</strong> non-compliant or warning items that can be automatically saved as Issues for tracking and remediation.
                    </p>
                    <button className="btn btn-primary" onClick={handleSaveAsIssues} disabled={saving}>
                      {saving ? '⏳ Saving…' : '💾 Save Findings as Issues'}
                    </button>
                  </div>
                </div>
              )}
            </div>
          )}

          {/* Raw Text Tab */}
          {activeTab === 'raw' && (
            <div className="card">
              <div className="card-header">
                <div className="card-title">Extracted Raw Text</div>
                <span style={{ fontSize: 12, color: 'var(--text-muted)' }}>First 2,000 characters</span>
              </div>
              <div className="card-body">
                <pre style={{
                  background: 'var(--bg-secondary)', padding: 16,
                  borderRadius: 8, fontSize: 12, lineHeight: 1.7,
                  color: 'var(--text-secondary)', whiteSpace: 'pre-wrap',
                  wordBreak: 'break-word', maxHeight: 500, overflow: 'auto',
                  border: '1px solid var(--border-subtle)',
                }}>
                  {result.rawText || 'No text extracted'}
                </pre>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}

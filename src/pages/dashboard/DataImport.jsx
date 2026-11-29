import { useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import DashboardLayout from '../../components/DashboardLayout';
import Topbar from '../../components/Topbar';
import { downloadCsv } from '../../utils/downloadCsv';

export default function DataImport() {
  const [dragOver, setDragOver] = useState(false);
  const [file, setFile] = useState(null);
  const [step, setStep] = useState('upload'); // upload | preview | done
  const [importing, setImporting] = useState(false);
  const fileInputRef = useRef(null);

  const previewData = [
    { emp_id: 'EMP-001', name: 'Priya Sharma', dept: 'HR', date: '2026-10-01', status: 'Present', hours: 8 },
    { emp_id: 'EMP-002', name: 'Rahul Verma', dept: 'HR', date: '2026-10-01', status: 'Present', hours: 8 },
    { emp_id: 'EMP-003', name: 'Ananya Patel', dept: 'HR', date: '2026-10-01', status: 'On Leave', hours: 0 },
    { emp_id: 'EMP-004', name: 'Kiran Rao', dept: 'Sales', date: '2026-10-01', status: 'Present', hours: 9 },
    { emp_id: 'EMP-005', name: 'Deepak Nair', dept: 'HR', date: '2026-10-01', status: null, hours: null },
  ];

  const handleDrop = (e) => {
    e.preventDefault();
    setDragOver(false);
    const f = e.dataTransfer.files[0];
    if (f) { setFile(f); setStep('preview'); }
  };

  const handleImport = () => {
    setImporting(true);
    setTimeout(() => { setImporting(false); setStep('done'); }, 250);
  };

  return (
    <DashboardLayout>
      <Topbar title="Structured Data Ingest" subtitle="CSV / Excel Pipeline · FR-04" />
      <div className="page-content">

        {/* Step tracker */}
        <div style={{ display: 'flex', gap: 12, marginBottom: 32, alignItems: 'center' }}>
          {[
            { id: 'upload', label: '1. source file selection' },
            { id: 'preview', label: '2. schema & record preview' },
            { id: 'done', label: '3. preview complete' },
          ].map(s => {
            const isActive = step === s.id;
            return (
              <div
                key={s.id}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: 8,
                  padding: '8px 16px',
                  borderRadius: 'var(--radius-full)',
                  background: isActive ? 'var(--color-primary)' : 'var(--color-surface)',
                  color: isActive ? 'var(--color-surface)' : '#888',
                  border: '1px solid var(--color-border)',
                  fontFamily: 'var(--font-mono)',
                  fontSize: 12,
                  letterSpacing: '0.04em',
                }}
              >
                {isActive && <span className="status-dot status-dot-orange" />}
                {s.label}
              </div>
            );
          })}
        </div>

        {step === 'upload' && (
          <div style={{ maxWidth: 640 }}>
            {/* Drop zone */}
            <div
              onDragOver={e => { e.preventDefault(); setDragOver(true); }}
              onDragLeave={() => setDragOver(false)}
              onDrop={handleDrop}
              style={{
                border: `1px dashed ${dragOver ? 'var(--color-tertiary)' : 'var(--color-primary)'}`,
                borderRadius: 'var(--radius-md)',
                padding: '48px 32px',
                textAlign: 'center',
                background: dragOver ? 'rgba(255, 145, 0, 0.05)' : 'var(--color-surface)',
                marginBottom: 20,
                transition: 'border-color 0.15s, background-color 0.15s',
              }}
            >
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                aria-label="Choose a CSV or Excel data file"
                style={{ width: '100%', border: 0, padding: 0, background: 'transparent', color: 'inherit', font: 'inherit', textAlign: 'center', cursor: 'pointer' }}
              >
              <span style={{
                width: 40,
                height: 40,
                borderRadius: 'var(--radius-full)',
                background: 'var(--color-neutral)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                margin: '0 auto 16px',
                fontSize: 18,
                color: 'var(--color-primary)',
              }}>
                ↓
              </span>
              <span style={{ display: 'block', fontFamily: 'var(--font-sans)', fontSize: 18, fontWeight: 500, marginBottom: 6 }}>
                Select or drag a structured data file
              </span>
              <span style={{ display: 'block', fontFamily: 'var(--font-mono)', fontSize: 12, color: '#888', marginBottom: 16 }}>
                Supports standard comma-separated (.csv) and Microsoft Excel (.xlsx) formats
              </span>
              <span className="chip chip-neutral" style={{ fontSize: 11 }}>
                utf-8 encoding recommended
              </span>
              </button>
              <input
                ref={fileInputRef}
                id="fileInput"
                name="sourceFile"
                type="file"
                accept=".csv,.xlsx,.xls"
                aria-label="Choose a CSV or Excel data file"
                style={{ display: 'none' }}
                onChange={e => {
                  if (e.target.files[0]) { setFile(e.target.files[0]); setStep('preview'); }
                }}
              />
            </div>

            {/* Template action */}
            <div className="card-surface" style={{ padding: 18, display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 14 }}>
              <div>
                <div style={{ fontFamily: 'var(--font-mono)', fontSize: 13, fontWeight: 500 }}>
                  Standard Attendance & Metric Template
                </div>
                <div style={{ fontFamily: 'var(--font-mono)', fontSize: 11, color: '#888' }}>
                  Includes required keys: employee_id, observation_date, status, hours_worked
                </div>
              </div>
              <button className="btn btn-secondary btn-xs" onClick={() => downloadCsv('kpi-insight-attendance-template.csv', [{ employee_id: '', observation_date: '', status: '', hours_worked: '' }])}>Download CSV Template</button>
            </div>

            {/* Load mock demo */}
            <button
              className="btn btn-secondary btn-sm"
              style={{ width: '100%' }}
              onClick={() => {
                setFile({ name: 'HR_Attendance_Oct2026.csv', size: 24580 });
                setStep('preview');
              }}
            >
              load reference test dataset (HR_Attendance_Oct2026.csv) →
            </button>
          </div>
        )}

        {step === 'preview' && (
          <div>
            <div style={{ display: 'flex', gap: 12, alignItems: 'center', marginBottom: 20, justifyContent: 'space-between' }}>
              <div className="card-surface" style={{ padding: '10px 16px', display: 'flex', gap: 12, alignItems: 'center' }}>
                <span style={{ fontFamily: 'var(--font-mono)', fontSize: 13, fontWeight: 500 }}>
                  {file?.name}
                </span>
                <span style={{ color: '#ccc' }}>·</span>
                <span style={{ fontFamily: 'var(--font-mono)', fontSize: 11, color: '#888' }}>
                  Sample preview · 5 target attributes
                </span>
              </div>
              <div style={{ display: 'flex', gap: 8 }}>
                <span className="chip chip-green" style={{ fontSize: 11 }}>schema valid</span>
                <span className="chip chip-orange" style={{ fontSize: 11 }}>1 null anomaly flagged</span>
              </div>
            </div>

            {/* Preview table */}
            <div className="card-surface" style={{ padding: 0, overflow: 'hidden', marginBottom: 20 }}>
              <div style={{ padding: '14px 20px', borderBottom: '1px solid var(--color-border)' }}>
                <span style={{ fontFamily: 'var(--font-sans)', fontSize: 14, fontWeight: 500 }}>
                  Preliminary Inspection (First 5 Sample Records)
                </span>
              </div>
              <div style={{ overflowX: 'auto' }}>
                <table className="table">
                  <thead>
                    <tr>
                      {Object.keys(previewData[0]).map(k => <th key={k}>{k}</th>)}
                      <th>Pre-Validation Status</th>
                    </tr>
                  </thead>
                  <tbody>
                    {previewData.map((row, i) => {
                      const hasIssue = Object.values(row).some(v => v === null);
                      return (
                        <tr key={i}>
                          {Object.values(row).map((v, j) => (
                            <td key={j} style={{ color: v === null ? 'var(--color-error)' : 'inherit' }}>
                              {v === null ? 'null (missing)' : String(v)}
                            </td>
                          ))}
                          <td>
                            <span className={`chip ${hasIssue ? 'chip-red' : 'chip-green'}`} style={{ fontSize: 10 }}>
                              {hasIssue ? 'format flaw' : 'valid'}
                            </span>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>

            <div style={{ display: 'flex', gap: 10 }}>
              <button className="btn btn-secondary btn-sm" onClick={() => setStep('upload')}>
                ← cancel / reselect
              </button>
              <button className="btn btn-primary btn-sm" onClick={handleImport} disabled={importing}>
                {importing ? 'preparing preview…' : 'finish sample preview →'}
              </button>
            </div>
          </div>
        )}

        {step === 'done' && (
          <div style={{ maxWidth: 520, margin: '40px auto 0', textAlign: 'center' }}>
            <div style={{
              width: 48,
              height: 48,
              borderRadius: 'var(--radius-full)',
              background: '#16a34a',
              color: '#ffffff',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              margin: '0 auto 20px',
              fontSize: 20,
            }}>
              ✓
            </div>
            <h2 className="headline-sm" style={{ marginBottom: 8 }}>
              Sample Preview Complete
            </h2>
            <p style={{ fontFamily: 'var(--font-mono)', fontSize: 13, color: '#888', marginBottom: 28, lineHeight: 1.6 }}>
              This frontend demo does not upload or save files. The preview above uses example rows; connect an import API to validate and store the selected file.
            </p>

            <div style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(3, 1fr)',
              gap: 1,
              background: 'var(--color-border)',
              border: '1px solid var(--color-border)',
              borderRadius: 'var(--radius-sm)',
              overflow: 'hidden',
              marginBottom: 28,
            }}>
              {[
                { l: 'sample rows shown', v: String(previewData.length) },
                { l: 'stored in backend', v: '0' },
                { l: 'file uploaded', v: 'No' },
              ].map((s, i) => (
                <div key={i} style={{ background: 'var(--color-surface)', padding: '14px' }}>
                  <div style={{ fontFamily: 'var(--font-mono)', fontSize: 10, color: '#888', marginBottom: 4 }}>{s.l}</div>
                  <div style={{
                    fontFamily: 'var(--font-sans)',
                    fontSize: 20,
                    fontWeight: 500,
                    color: s.isOrange ? 'var(--color-tertiary)' : s.isGreen ? '#16a34a' : 'var(--color-primary)',
                  }}>{s.v}</div>
                </div>
              ))}
            </div>

            <div style={{ display: 'flex', gap: 10, justifyContent: 'center' }}>
              <Link to="/dashboard/validation" className="btn btn-secondary btn-sm">
                inspect validation findings
              </Link>
              <Link to="/dashboard" className="btn btn-primary btn-sm">
                open dashboard →
              </Link>
            </div>
          </div>
        )}

      </div>
    </DashboardLayout>
  );
}

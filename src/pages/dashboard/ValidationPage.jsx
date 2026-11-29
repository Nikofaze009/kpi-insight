import { useState } from 'react';
import DashboardLayout from '../../components/DashboardLayout';
import Topbar from '../../components/Topbar';
import { downloadCsv } from '../../utils/downloadCsv';
import { validationRules, dataQualityStats } from '../../data/mockData';

export default function ValidationPage() {
  const [running, setRunning] = useState(false);
  const [ran, setRan] = useState(false);

  const handleRun = () => {
    setRunning(true);
    setTimeout(() => { setRunning(false); setRan(true); }, 1200);
  };

  const findings = [
    { id: 'F-001', record: 'REC-005', rule: 'Required Fields', field: 'attendance_status', severity: 'critical', message: 'Field attendance_status contains null value — record disqualified from calculation' },
    { id: 'F-002', record: 'REC-010', rule: 'Duplicate Detection', field: 'employee_id', severity: 'high', message: 'Duplicate composite key (employee_id=EMP-009, date=2026-10-01) — only initial instance retained' },
    { id: 'F-003', record: 'REC-022', rule: 'Value Range', field: 'hours_worked', severity: 'medium', message: 'Metric value hours_worked=26.5 exceeds permissible diurnal maximum (24.0)' },
    { id: 'F-004', record: 'REC-031', rule: 'Date Format', field: 'record_date', severity: 'high', message: 'Date literal "01/10/2026" fails ISO 8601 (YYYY-MM-DD) standard' },
    { id: 'F-005', record: 'REC-048', rule: 'Referential Integrity', field: 'department_id', severity: 'critical', message: 'Identifier department_id=DEPT-99 lacks target foreign key relation' },
  ];

  return (
    <DashboardLayout>
      <Topbar title="Data Validation Engine" subtitle="Rules FR-05 · FR-06 · FR-07" />
      <div className="page-content">

        {/* Aggregate Strip */}
        <div style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))',
          gap: 1,
          background: 'var(--color-border)',
          border: '1px solid var(--color-border)',
          borderRadius: 'var(--radius-md)',
          overflow: 'hidden',
          marginBottom: 24,
        }}>
          {[
            { label: 'clean / valid', val: dataQualityStats.validRecords.toLocaleString(), isGreen: true },
            { label: 'syntax / field invalid', val: dataQualityStats.invalidRecords, isError: true },
            { label: 'duplicate occurrences', val: dataQualityStats.duplicateRecords, isOrange: true },
            { label: 'missing null values', val: dataQualityStats.missingFields },
            { label: 'composite dq index', val: `${dataQualityStats.overallScore}%` },
          ].map((s, i) => (
            <div key={i} style={{ background: 'var(--color-surface)', padding: '14px 18px' }}>
              <div style={{ fontFamily: 'var(--font-mono)', fontSize: 11, color: '#888', letterSpacing: '0.06em', marginBottom: 4 }}>
                {s.label}
              </div>
              <div style={{
                fontFamily: 'var(--font-sans)',
                fontSize: 24,
                fontWeight: 500,
                color: s.isError ? 'var(--color-error)' : s.isOrange ? 'var(--color-tertiary)' : s.isGreen ? '#16a34a' : 'var(--color-primary)',
              }}>
                {s.val}
              </div>
            </div>
          ))}
        </div>

        {/* Validation Rules Section */}
        <div className="card-surface" style={{ padding: 0, overflow: 'hidden', marginBottom: 24 }}>
          <div style={{ padding: '16px 20px', borderBottom: '1px solid var(--color-border)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <div>
              <span style={{ fontFamily: 'var(--font-sans)', fontSize: 15, fontWeight: 500 }}>
                Sample Validation Rules
              </span>
              <p style={{ fontFamily: 'var(--font-mono)', fontSize: 11, color: '#888', marginTop: 2 }}>
                These example checks illustrate how records could be reviewed before KPI calculations.
              </p>
            </div>
            <button type="button" className="btn btn-primary btn-sm" onClick={handleRun} disabled={running}>
              {running ? 'checking sample rules…' : ran ? 'Run sample checks again' : 'Run sample checks'}
            </button>
            <span role="status" aria-live="polite" className="sr-only">{ran ? 'Sample validation preview completed.' : ''}</span>
          </div>

          <div style={{ overflowX: 'auto' }}>
            <table className="table">
              <thead>
                <tr>
                  <th>Rule ID</th>
                  <th>Verification Scope</th>
                  <th>Constraint Description</th>
                  <th>Severity</th>
                  <th>Pass Rate (%)</th>
                  <th>Violation Count</th>
                </tr>
              </thead>
              <tbody>
                {validationRules.map(r => (
                  <tr key={r.id}>
                    <td><code style={{ fontSize: 12, color: 'var(--color-primary)' }}>{r.id}</code></td>
                    <td style={{ fontWeight: 500 }}>{r.name}</td>
                    <td style={{ color: '#666' }}>{r.description}</td>
                    <td>
                      <span className={`chip ${r.severity === 'critical' ? 'chip-red' : r.severity === 'high' ? 'chip-orange' : 'chip-neutral'}`} style={{ fontSize: 10 }}>
                        {r.severity}
                      </span>
                    </td>
                    <td>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                        <div className="progress-bar" style={{ width: 80 }}>
                          <div className="progress-fill" style={{ width: `${r.passRate}%`, background: r.passRate > 99 ? '#16a34a' : 'var(--color-primary)' }} />
                        </div>
                        <span style={{ fontFamily: 'var(--font-mono)', fontSize: 12 }}>{r.passRate}%</span>
                      </div>
                    </td>
                    <td style={{ fontFamily: 'var(--font-mono)', color: r.failCount > 0 ? 'var(--color-error)' : '#16a34a', fontWeight: 500 }}>
                      {r.failCount}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Validation Findings */}
        <div className="card-surface" style={{ padding: 0, overflow: 'hidden' }}>
          <div style={{ padding: '16px 20px', borderBottom: '1px solid var(--color-border)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <div>
              <span style={{ fontFamily: 'var(--font-sans)', fontSize: 15, fontWeight: 500 }}>
                Exceptions & Findings Register
              </span>
              <span style={{ fontFamily: 'var(--font-mono)', fontSize: 11, color: '#888', marginLeft: 10 }}>
                {findings.length} actionable anomalies flagged
              </span>
            </div>
            <button className="btn btn-secondary btn-xs" onClick={() => downloadCsv('kpi-insight-validation-findings.csv', findings)}>Export Findings CSV</button>
          </div>

          <div>
            {findings.map((f, i) => (
              <div
                key={f.id}
                style={{
                  padding: '14px 20px',
                  borderBottom: i < findings.length - 1 ? '1px solid var(--color-border)' : 'none',
                  display: 'flex',
                  gap: 16,
                  alignItems: 'flex-start',
                }}
              >
                <span className={`status-dot status-dot-${f.severity === 'critical' ? 'red' : 'orange'}`} style={{ marginTop: 6 }} />
                <div style={{ flex: 1 }}>
                  <div style={{ display: 'flex', gap: 10, alignItems: 'center', marginBottom: 4 }}>
                    <code style={{ fontSize: 12, fontWeight: 500, color: 'var(--color-primary)' }}>{f.record}</code>
                    <span className="chip chip-neutral" style={{ fontSize: 10 }}>{f.rule}</span>
                    <span style={{ fontFamily: 'var(--font-mono)', fontSize: 11, color: '#888' }}>field: {f.field}</span>
                  </div>
                  <p style={{ fontFamily: 'var(--font-mono)', fontSize: 12, color: '#555', lineHeight: 1.6 }}>
                    {f.message}
                  </p>
                </div>
                <span className={`chip ${f.severity === 'critical' ? 'chip-red' : 'chip-orange'}`} style={{ fontSize: 10 }}>
                  {f.severity}
                </span>
              </div>
            ))}
          </div>
        </div>

      </div>
    </DashboardLayout>
  );
}

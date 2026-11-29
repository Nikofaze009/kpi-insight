import DashboardLayout from '../../components/DashboardLayout';
import Topbar from '../../components/Topbar';
import { downloadCsv } from '../../utils/downloadCsv';
import { exclusionReasons, kpiCards, records } from '../../data/mockData';

export default function ExclusionsPage() {
  const excluded = records.filter(r => r.status === 'excluded');

  return (
    <DashboardLayout>
      <Topbar title="Exclusion Tracking Engine" subtitle="Rules & Rationale Ledger · FR-10 · FR-11" />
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
            { label: 'total excluded records', val: excluded.length, isError: true },
            { label: 'cataloged reasons', val: exclusionReasons.length },
            { label: 'monitored kpi scope', val: kpiCards.length },
            { label: 'audit capture rate', val: '100%', isGreen: true },
          ].map((s, i) => (
            <div key={i} style={{ background: 'var(--color-surface)', padding: '14px 18px' }}>
              <div style={{ fontFamily: 'var(--font-mono)', fontSize: 11, color: '#888', letterSpacing: '0.06em', marginBottom: 4 }}>
                {s.label}
              </div>
              <div style={{
                fontFamily: 'var(--font-sans)',
                fontSize: 24,
                fontWeight: 500,
                color: s.isError ? 'var(--color-error)' : s.isGreen ? '#16a34a' : 'var(--color-primary)',
              }}>
                {s.val}
              </div>
            </div>
          ))}
        </div>

        {/* 2-Column Split: Reason Breakdown & KPI Exclusion Distribution */}
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 20, marginBottom: 24 }}>
          {/* Reason breakdown */}
          <div className="card-surface" style={{ padding: 24 }}>
            <div style={{ fontFamily: 'var(--font-mono)', fontSize: 11, color: '#888', letterSpacing: '0.08em', marginBottom: 4 }}>
              statutory justification
            </div>
            <h3 style={{ fontFamily: 'var(--font-sans)', fontSize: 16, fontWeight: 500, marginBottom: 18 }}>
              Distribution by Exclusion Reason
            </h3>

            {exclusionReasons.map((r, i) => (
              <div key={i} style={{ marginBottom: 14 }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', fontFamily: 'var(--font-mono)', fontSize: 12, marginBottom: 5 }}>
                  <span style={{ color: 'var(--color-primary)' }}>{r.reason}</span>
                  <span style={{ color: '#888' }}>{r.count} records ({r.percentage}%)</span>
                </div>
                <div className="progress-bar">
                  <div className="progress-fill" style={{ width: `${r.percentage}%`, background: 'var(--color-primary)' }} />
                </div>
              </div>
            ))}
          </div>

          {/* Exclusions per KPI */}
          <div className="card-surface" style={{ padding: 24 }}>
            <div style={{ fontFamily: 'var(--font-mono)', fontSize: 11, color: '#888', letterSpacing: '0.08em', marginBottom: 4 }}>
              population impact
            </div>
            <h3 style={{ fontFamily: 'var(--font-sans)', fontSize: 16, fontWeight: 500, marginBottom: 18 }}>
              Exclusion Share by Indicator
            </h3>

            {kpiCards.map(kpi => {
              const pct = ((kpi.excludedRecords / kpi.totalRecords) * 100).toFixed(1);
              return (
                <div key={kpi.id} style={{ marginBottom: 14 }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', fontFamily: 'var(--font-mono)', fontSize: 12, marginBottom: 5 }}>
                    <span style={{ color: 'var(--color-primary)' }}>{kpi.name}</span>
                    <span style={{ color: 'var(--color-tertiary)', fontWeight: 500 }}>
                      {kpi.excludedRecords} / {kpi.totalRecords} ({pct}%)
                    </span>
                  </div>
                  <div className="progress-bar">
                    <div className="progress-fill progress-fill-orange" style={{ width: `${pct}%` }} />
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Excluded Records Table */}
        <div className="card-surface" style={{ padding: 0, overflow: 'hidden' }}>
          <div style={{ padding: '16px 20px', borderBottom: '1px solid var(--color-border)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <div>
              <span style={{ fontFamily: 'var(--font-sans)', fontSize: 15, fontWeight: 500 }}>
                Auditable Exclusions Ledger
              </span>
              <p style={{ fontFamily: 'var(--font-mono)', fontSize: 11, color: '#888', marginTop: 2 }}>
                Each exclusion records who, when, and why an entry was disqualified.
              </p>
            </div>
            <button className="btn btn-secondary btn-xs" onClick={() => downloadCsv('kpi-insight-exclusions.csv', excluded)}>Export Exclusions CSV</button>
          </div>

          <div style={{ overflowX: 'auto' }}>
            <table className="table" aria-label="Excluded source records">
              <caption className="sr-only">Records excluded from KPI calculations and their reasons</caption>
              <thead>
                <tr>
                  <th>Record ID</th>
                  <th>Employee / Unit</th>
                  <th>Department</th>
                  <th>KPI Scope</th>
                  <th>Validation Flag</th>
                  <th>Exclusion Rationale</th>
                  <th>Source Feed</th>
                </tr>
              </thead>
              <tbody>
                {excluded.map(r => (
                  <tr key={r.id}>
                    <td><code style={{ fontSize: 12, color: 'var(--color-error)' }}>{r.id}</code></td>
                    <td style={{ fontWeight: 500 }}>{r.employee}</td>
                    <td>{r.department}</td>
                    <td><span className="chip chip-neutral" style={{ fontSize: 10 }}>{r.kpi}</span></td>
                    <td><span className="chip chip-neutral" style={{ fontSize: 10 }}>{r.validationStatus}</span></td>
                    <td style={{ color: 'var(--color-tertiary)', fontWeight: 500, fontSize: 12 }}>{r.note || 'Eligibility rule not satisfied'}</td>
                    <td style={{ color: '#666' }}>{r.source}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

      </div>
    </DashboardLayout>
  );
}

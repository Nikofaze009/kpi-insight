import DashboardLayout from '../../components/DashboardLayout';
import Topbar from '../../components/Topbar';
import { auditLog, dataQualityStats, kpiCards, records, trendData } from '../../data/mockData';
import { downloadCsv } from '../../utils/downloadCsv';

export default function ReportsPage() {
  const reportTypes = [
    { id: 'full', name: 'Executive KPI Summary', desc: 'KPI values, formulas, targets, and quality scores from the current demo dataset.', scope: `${kpiCards.length} KPIs · CSV`, rows: kpiCards },
    { id: 'exclusion', name: 'Exclusion Rationale', desc: 'Excluded demo records and their recorded reasons.', scope: 'CSV', rows: records.filter(record => record.status === 'excluded') },
    { id: 'quality', name: 'Source Data Quality Summary', desc: 'Sample quality totals used by the demo dashboard.', scope: 'CSV', rows: [dataQualityStats] },
    { id: 'trend', name: 'KPI Trend Summary', desc: 'Monthly sample values used by the dashboard trend chart.', scope: 'CSV', rows: trendData },
    { id: 'audit', name: 'Audit Event Ledger', desc: 'Sample events from the local audit timeline.', scope: 'CSV', rows: auditLog },
  ];
  const exportKpis = () => downloadCsv('kpi-insight-summary.csv', kpiCards);

  return (
    <DashboardLayout>
      <Topbar title="Management Reports & Dossiers" subtitle="Export Engine · FR-15" />
      <div className="page-content">

        {/* Action Header Card */}
        <div className="card-surface" style={{ padding: 24, marginBottom: 28, display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 20, flexWrap: 'wrap' }}>
          <div>
            <div style={{ fontFamily: 'var(--font-mono)', fontSize: 11, color: '#888', letterSpacing: '0.08em', marginBottom: 4 }}>
              monthly report cycle
            </div>
            <h3 style={{ fontFamily: 'var(--font-sans)', fontSize: 18, fontWeight: 500 }}>
              October 2026 Comprehensive MIS Dossier
            </h3>
            <p style={{ fontFamily: 'var(--font-mono)', fontSize: 12, color: '#666', marginTop: 4 }}>
              This prototype exports the sample KPI and audit data as CSV files.
            </p>
          </div>

          <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
            <button className="btn btn-primary btn-sm" onClick={exportKpis}>Download KPI Summary CSV</button>
          </div>
        </div>

        {/* Report Templates Matrix */}
        <div style={{ fontFamily: 'var(--font-mono)', fontSize: 11, color: '#888', letterSpacing: '0.08em', marginBottom: 12 }}>
          available report configurations
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))', gap: 16, marginBottom: 32 }}>
          {reportTypes.map(r => (
            <div key={r.id} className="card-surface" style={{ padding: 20, display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
              <div>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 8 }}>
                  <h4 style={{ fontFamily: 'var(--font-sans)', fontSize: 16, fontWeight: 500, color: 'var(--color-primary)' }}>
                    {r.name}
                  </h4>
                </div>
                <p style={{ fontFamily: 'var(--font-mono)', fontSize: 12, color: '#666', lineHeight: 1.6, marginBottom: 16 }}>
                  {r.desc}
                </p>
              </div>

              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderTop: '1px solid var(--color-border)', paddingTop: 14 }}>
                <span style={{ fontFamily: 'var(--font-mono)', fontSize: 11, color: '#888' }}>
                  {r.scope}
                </span>

                <button className="btn btn-primary btn-xs" onClick={() => downloadCsv(`kpi-insight-${r.id}.csv`, r.rows)} disabled={!r.rows.length}>Download CSV</button>
              </div>
            </div>
          ))}
        </div>

        {/* Summary Table Preview */}
        <div className="card-surface" style={{ padding: 0, overflow: 'hidden' }}>
          <div style={{ padding: '16px 20px', borderBottom: '1px solid var(--color-border)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <span style={{ fontFamily: 'var(--font-sans)', fontSize: 15, fontWeight: 500 }}>
              Tabular KPI Audit Summary
            </span>
            <span style={{ fontFamily: 'var(--font-mono)', fontSize: 11, color: '#888' }}>
              October 2026 Reporting Baseline
            </span>
          </div>

          <div style={{ overflowX: 'auto' }}>
            <table className="table">
              <thead>
                <tr>
                  <th>Indicator Name</th>
                  <th>Department</th>
                  <th>Canonical Formula</th>
                  <th>Numerator</th>
                  <th>Denominator</th>
                  <th>Result</th>
                  <th>Benchmark</th>
                  <th>Variance</th>
                  <th>Data Quality</th>
                  <th>State</th>
                </tr>
              </thead>
              <tbody>
                {kpiCards.map(k => {
                  const variance = (k.value - k.target).toFixed(2);
                  const isPositive = parseFloat(variance) >= 0;
                  return (
                    <tr key={k.id}>
                      <td style={{ fontWeight: 500 }}>{k.name}</td>
                      <td>{k.department}</td>
                      <td><code style={{ fontSize: 11, color: '#555' }}>{k.formula}</code></td>
                      <td style={{ color: '#16a34a', fontWeight: 500 }}>{k.numerator.toLocaleString()}</td>
                      <td>{k.denominator.toLocaleString()}</td>
                      <td style={{ fontWeight: 500 }}>{k.value.toFixed(2)}{k.unit}</td>
                      <td>{k.target}{k.unit}</td>
                      <td style={{ color: isPositive ? '#16a34a' : 'var(--color-tertiary)', fontWeight: 500 }}>
                        {isPositive ? '+' : ''}{variance}{k.unit}
                      </td>
                      <td>{k.dataQuality}%</td>
                      <td>
                        <span className={`chip ${k.status === 'success' ? 'chip-green' : 'chip-orange'}`} style={{ fontSize: 10 }}>
                          {k.status === 'success' ? 'on track' : 'watch'}
                        </span>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>

      </div>
    </DashboardLayout>
  );
}

import DashboardLayout from '../../components/DashboardLayout';
import Topbar from '../../components/Topbar';
import { dataQualityStats, kpiCards } from '../../data/mockData';
import { RadarChart, Radar, PolarGrid, PolarAngleAxis, PolarRadiusAxis, ResponsiveContainer } from 'recharts';

const radarData = [
  { metric: 'Completeness', score: 97.2 },
  { metric: 'Accuracy', score: 95.8 },
  { metric: 'Consistency', score: 98.1 },
  { metric: 'Timeliness', score: 93.5 },
  { metric: 'Uniqueness', score: 99.6 },
  { metric: 'Validity', score: 96.4 },
];

const sourceQuality = [
  { source: 'HRMS Ingest', records: 1200, quality: 97.5, issues: 30 },
  { source: 'Sales CRM', records: 850, quality: 94.1, issues: 50 },
  { source: 'Finance Ledger', records: 420, quality: 99.0, issues: 4 },
  { source: 'Ops Manufacturing', records: 2015, quality: 99.3, issues: 14 },
  { source: 'Logistics Fleet', records: 1034, quality: 96.7, issues: 34 },
];

export default function DataQualityPage() {
  return (
    <DashboardLayout>
      <Topbar title="Data Quality Intelligence" subtitle="System Diagnostics & Dimensions · FR-13" />
      <div className="page-content">

        {/* Hero Quality Summary Card */}
        <div className="card-surface" style={{ padding: 28, marginBottom: 24, borderTop: '3px solid var(--color-primary)' }}>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 2fr', gap: 32, alignItems: 'center' }}>
            <div>
              <div style={{ fontFamily: 'var(--font-mono)', fontSize: 11, color: '#888', letterSpacing: '0.08em', marginBottom: 4 }}>
                composite quality metric
              </div>
              <div style={{ fontFamily: 'var(--font-sans)', fontSize: 64, fontWeight: 500, color: 'var(--color-primary)', lineHeight: 1 }}>
                {dataQualityStats.overallScore}<span style={{ fontSize: 24, color: '#888' }}>%</span>
              </div>
              <p style={{ fontFamily: 'var(--font-mono)', fontSize: 12, color: '#666', marginTop: 8 }}>
                Demo summary across {dataQualityStats.totalRecords.toLocaleString()} sample source records and 5 example departmental feeds.
              </p>
            </div>

            <div style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(4, 1fr)',
              gap: 1,
              background: 'var(--color-border)',
              border: '1px solid var(--color-border)',
              borderRadius: 'var(--radius-sm)',
              overflow: 'hidden',
            }}>
              {[
                { label: 'clean records', val: dataQualityStats.validRecords.toLocaleString(), isGreen: true },
                { label: 'format rejected', val: dataQualityStats.invalidRecords, isError: true },
                { label: 'duplicate occurrences', val: dataQualityStats.duplicateRecords, isOrange: true },
                { label: 'null field missing', val: dataQualityStats.missingFields },
              ].map((s, idx) => (
                <div key={idx} style={{ background: 'var(--color-surface)', padding: '14px' }}>
                  <div style={{ fontFamily: 'var(--font-mono)', fontSize: 10, color: '#888', marginBottom: 4 }}>{s.label}</div>
                  <div style={{
                    fontFamily: 'var(--font-sans)',
                    fontSize: 20,
                    fontWeight: 500,
                    color: s.isError ? 'var(--color-error)' : s.isOrange ? 'var(--color-tertiary)' : s.isGreen ? '#16a34a' : 'var(--color-primary)',
                  }}>{s.val}</div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Charts Split: Radar Dimensions & Source Quality */}
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 20, marginBottom: 24 }}>
          {/* Radar chart */}
          <div className="card-surface" style={{ padding: 24 }}>
            <div style={{ fontFamily: 'var(--font-mono)', fontSize: 11, color: '#888', letterSpacing: '0.08em', marginBottom: 4 }}>
              data governance
            </div>
            <h3 style={{ fontFamily: 'var(--font-sans)', fontSize: 16, fontWeight: 500, marginBottom: 12 }}>
              6-Dimensional Quality Profile
            </h3>
            <ResponsiveContainer width="100%" height={240}>
              <RadarChart data={radarData} cx="50%" cy="50%" outerRadius="75%">
                <PolarGrid stroke="#d5d5ca" />
                <PolarAngleAxis dataKey="metric" tick={{ fontSize: 11, fill: '#666', fontFamily: 'Geist Mono, monospace' }} />
                <PolarRadiusAxis angle={30} domain={[85, 100]} tick={{ fontSize: 10, fill: '#999', fontFamily: 'Geist Mono, monospace' }} />
                <Radar name="Score" dataKey="score" stroke="#232323" fill="#f05535" fillOpacity={0.2} strokeWidth={1.5} />
              </RadarChart>
            </ResponsiveContainer>
          </div>

          {/* Source quality */}
          <div className="card-surface" style={{ padding: 24 }}>
            <div style={{ fontFamily: 'var(--font-mono)', fontSize: 11, color: '#888', letterSpacing: '0.08em', marginBottom: 4 }}>
              pipeline breakdown
            </div>
            <h3 style={{ fontFamily: 'var(--font-sans)', fontSize: 16, fontWeight: 500, marginBottom: 16 }}>
              Compliance by Source Feed
            </h3>
            {sourceQuality.map((s, i) => (
              <div key={i} style={{ marginBottom: 14 }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', fontFamily: 'var(--font-mono)', fontSize: 12, marginBottom: 5 }}>
                  <span style={{ color: 'var(--color-primary)', fontWeight: 500 }}>{s.source}</span>
                  <div style={{ display: 'flex', gap: 10 }}>
                    <span style={{ color: '#888' }}>{s.records.toLocaleString()} rows</span>
                    <span style={{ color: s.quality >= 98 ? '#16a34a' : 'var(--color-tertiary)', fontWeight: 500 }}>
                      {s.quality}%
                    </span>
                  </div>
                </div>
                <div className="progress-bar">
                  <div
                    className="progress-fill"
                    style={{
                      width: `${s.quality}%`,
                      background: s.quality >= 98 ? '#16a34a' : 'var(--color-tertiary)',
                    }}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Quality by KPI table */}
        <div className="card-surface" style={{ padding: 0, overflow: 'hidden' }}>
          <div style={{ padding: '16px 20px', borderBottom: '1px solid var(--color-border)' }}>
            <span style={{ fontFamily: 'var(--font-sans)', fontSize: 15, fontWeight: 500 }}>
              Metric-Level Data Quality Register
            </span>
          </div>
          <div style={{ overflowX: 'auto' }}>
            <table className="table">
              <thead>
                <tr>
                  <th>Indicator</th>
                  <th>Department</th>
                  <th>Evaluated Rows</th>
                  <th>Passed Inclusion</th>
                  <th>Excluded</th>
                  <th>Composite DQ Score</th>
                  <th>Evaluation Rating</th>
                </tr>
              </thead>
              <tbody>
                {kpiCards.map(k => (
                  <tr key={k.id}>
                    <td style={{ fontWeight: 500 }}>{k.name}</td>
                    <td>{k.department}</td>
                    <td>{k.totalRecords.toLocaleString()}</td>
                    <td style={{ color: '#16a34a' }}>{k.includedRecords}</td>
                    <td style={{ color: 'var(--color-error)' }}>{k.excludedRecords}</td>
                    <td>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                        <div className="progress-bar" style={{ width: 80 }}>
                          <div className="progress-fill" style={{ width: `${k.dataQuality}%`, background: k.dataQuality >= 98 ? '#16a34a' : 'var(--color-tertiary)' }} />
                        </div>
                        <span style={{ fontFamily: 'var(--font-mono)', fontSize: 12 }}>{k.dataQuality}%</span>
                      </div>
                    </td>
                    <td>
                      <span className={`chip ${k.dataQuality >= 98 ? 'chip-green' : 'chip-neutral'}`} style={{ fontSize: 10 }}>
                        {k.dataQuality >= 98 ? 'optimal' : 'standard'}
                      </span>
                    </td>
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


import { useSearchParams, useNavigate } from 'react-router-dom';
import DashboardLayout from '../../components/DashboardLayout';
import Topbar from '../../components/Topbar';
import { kpiCards, records, exclusionReasons } from '../../data/mockData';
import { readLiveKpis } from '../../data/liveKpiStore';
import { downloadCsv } from '../../utils/downloadCsv';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';

export default function KPIDrillDown() {
  const [params, setParams] = useSearchParams();
  const navigate = useNavigate();
  const kpiId = params.get('kpi') || 'attendance';
  const currentKpis = readLiveKpis(kpiCards);
  const kpi = currentKpis.find(k => k.id === kpiId) || currentKpis[0];
  const tabs = ['overview', 'records', 'exclusions', 'trend'];
  const activeTab = tabs.includes(params.get('tab')) ? params.get('tab') : 'overview';
  const setActiveTab = tab => setParams(current => {
    const next = new URLSearchParams(current);
    if (tab === 'overview') next.delete('tab');
    else next.set('tab', tab);
    return next;
  }, { replace: true });

  const historyData = kpi.history.map((v, i) => ({
    month: ['May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct'][i],
    value: v,
    target: kpi.target,
  }));

  const onTarget = kpi.id === 'defect' ? kpi.value <= kpi.target : kpi.value >= kpi.target;
  const kpiRecords = records.filter(r => r.kpi === kpi.id);

  return (
    <DashboardLayout>
      <Topbar title="KPI Traceability Engine" subtitle={`Drill-Down Inspection · ${kpi.name}`} />
      <div className="page-content">

        {/* Top KPI Selector Pills */}
        <div style={{ display: 'flex', gap: 10, marginBottom: 24, alignItems: 'center', flexWrap: 'wrap', justifyContent: 'space-between' }}>
          <button className="btn btn-secondary btn-sm" onClick={() => navigate('/dashboard')}>
            ← back to overview
          </button>
          <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
            {currentKpis.map(k => {
              const isSelected = k.id === kpiId;
              return (
                <button
                  key={k.id}
                  onClick={() => navigate(`/dashboard/drilldown?kpi=${k.id}`)}
                  style={{
                    fontFamily: 'var(--font-mono)',
                    fontSize: 12,
                    letterSpacing: '0.04em',
                    padding: '6px 14px',
                    borderRadius: 'var(--radius-full)',
                    border: '1px solid',
                    borderColor: isSelected ? 'var(--color-primary)' : 'var(--color-border)',
                    background: isSelected ? 'var(--color-primary)' : 'var(--color-surface)',
                    color: isSelected ? 'var(--color-surface)' : 'var(--color-primary)',
                    cursor: 'pointer',
                    transition: 'all 0.12s',
                  }}
                >
                  {k.name}
                </button>
              );
            })}
          </div>
        </div>

        {/* Hero Inspection Card in Content Architecture style */}
        <div className="card-surface" style={{ padding: 28, marginBottom: 24, borderTop: '3px solid var(--color-primary)' }}>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 32, alignItems: 'start' }}>

            {/* Left side: Main result & formula */}
            <div>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 6 }}>
                <span className={`status-dot status-dot-${onTarget ? 'green' : 'orange'}`} />
                <span style={{ fontFamily: 'var(--font-mono)', fontSize: 11, letterSpacing: '0.08em', color: '#888' }}>
                  {kpi.department.toLowerCase()} · {kpi.period.toLowerCase()}
                </span>
              </div>

              <h2 style={{ fontFamily: 'var(--font-sans)', fontSize: 24, fontWeight: 500, color: 'var(--color-primary)', marginBottom: 12 }}>
                {kpi.name}
              </h2>

              <div style={{ display: 'flex', alignItems: 'baseline', gap: 12, marginBottom: 16 }}>
                <span style={{ fontFamily: 'var(--font-sans)', fontSize: 64, fontWeight: 500, color: 'var(--color-primary)', lineHeight: 1 }}>
                  {kpi.value.toFixed(2)}
                </span>
                <span style={{ fontFamily: 'var(--font-mono)', fontSize: 20, color: '#888' }}>
                  {kpi.unit}
                </span>
                <span style={{ fontFamily: 'var(--font-mono)', fontSize: 13, color: onTarget ? '#16a34a' : 'var(--color-tertiary)' }}>
                  target: {kpi.target}{kpi.unit} ({onTarget ? '+' : ''}{(kpi.value - kpi.target).toFixed(2)}{kpi.unit})
                </span>
              </div>

              {/* Formula Block */}
              <div style={{
                background: 'var(--color-neutral)',
                border: '1px solid var(--color-border)',
                borderRadius: 'var(--radius-sm)',
                padding: '14px 16px',
                fontFamily: 'var(--font-mono)',
                fontSize: 13,
                lineHeight: 1.7,
              }}>
                <div style={{ color: '#888', fontSize: 11, letterSpacing: '0.06em', marginBottom: 4 }}>
                  canonical formula:
                </div>
                <div style={{ color: 'var(--color-primary)', fontWeight: 500 }}>
                  {kpi.formula}
                </div>
                <div style={{ color: '#555', marginTop: 4 }}>
                  = {kpi.numerator.toLocaleString()} / {kpi.denominator.toLocaleString()} × 100 = <strong>{kpi.value.toFixed(2)}%</strong>
                </div>
              </div>
            </div>

            {/* Right side: 6-cell metadata matrix */}
            <div style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(2, 1fr)',
              gap: 1,
              background: 'var(--color-border)',
              border: '1px solid var(--color-border)',
              borderRadius: 'var(--radius-sm)',
              overflow: 'hidden',
            }}>
              {[
                { label: 'Numerator (Included)', val: kpi.numerator.toLocaleString(), sub: kpi.numeratorLabel, highlight: true },
                { label: 'Denominator (Eligible)', val: kpi.denominator.toLocaleString(), sub: kpi.denominatorLabel },
                { label: 'Included Count', val: `${kpi.includedRecords} records`, sub: 'passed eligibility' },
                { label: 'Excluded Count', val: `${kpi.excludedRecords} records`, sub: 'recorded with reason', isError: kpi.excludedRecords > 0 },
                { label: 'Data Quality Rating', val: `${kpi.dataQuality}%`, sub: 'composite validation' },
                { label: 'Registered Source', val: kpi.source, sub: 'verified ingest batch' },
              ].map((cell, idx) => (
                <div key={idx} style={{ background: 'var(--color-surface)', padding: '12px 14px' }}>
                  <div style={{ fontFamily: 'var(--font-mono)', fontSize: 10, color: '#888', letterSpacing: '0.06em', marginBottom: 4 }}>
                    {cell.label}
                  </div>
                  <div style={{
                    fontFamily: 'var(--font-sans)',
                    fontSize: 16,
                    fontWeight: 500,
                    color: cell.isError ? 'var(--color-error)' : 'var(--color-primary)',
                  }}>
                    {cell.val}
                  </div>
                  <div style={{ fontFamily: 'var(--font-mono)', fontSize: 10, color: '#aaa', marginTop: 2 }}>
                    {cell.sub}
                  </div>
                </div>
              ))}
            </div>

          </div>
        </div>

        {/* Tab navigation */}
        <div style={{ display: 'flex', gap: 6, marginBottom: 20 }}>
          {[
            { id: 'overview', label: 'transparency overview' },
            { id: 'records', label: `supporting records (${kpi.includedRecords})` },
            { id: 'exclusions', label: `exclusion audit (${kpi.excludedRecords})` },
            { id: 'trend', label: 'historical trend' },
          ].map(t => (
            <button
              key={t.id}
              type="button"
              aria-pressed={activeTab === t.id}
              onClick={() => setActiveTab(t.id)}
              style={{
                fontFamily: 'var(--font-mono)',
                fontSize: 12,
                letterSpacing: '0.04em',
                padding: '8px 16px',
                borderRadius: 'var(--radius-full)',
                border: '1px solid',
                borderColor: activeTab === t.id ? 'var(--color-primary)' : 'var(--color-border)',
                background: activeTab === t.id ? 'var(--color-primary)' : 'var(--color-surface)',
                color: activeTab === t.id ? 'var(--color-surface)' : 'var(--color-primary)',
                cursor: 'pointer',
              }}
            >
              {t.label}
            </button>
          ))}
        </div>

        {/* Tab: Overview */}
        {activeTab === 'overview' && (
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 20 }}>
            {/* Exclusion reason breakdown */}
            <div className="card-surface" style={{ padding: 24 }}>
              <div style={{ fontFamily: 'var(--font-mono)', fontSize: 11, color: '#888', letterSpacing: '0.08em', marginBottom: 4 }}>
                FR-10 / FR-11 compliance
              </div>
              <h3 style={{ fontFamily: 'var(--font-sans)', fontSize: 16, fontWeight: 500, marginBottom: 18 }}>
                Exclusion Reasons Catalog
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

            {/* 13-point transparency checklist */}
            <div className="card-surface" style={{ padding: 24 }}>
              <div style={{ fontFamily: 'var(--font-mono)', fontSize: 11, color: '#888', letterSpacing: '0.08em', marginBottom: 4 }}>
                audit compliance
              </div>
              <h3 style={{ fontFamily: 'var(--font-sans)', fontSize: 16, fontWeight: 500, marginBottom: 18 }}>
                13-Field Verification Checklist
              </h3>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8 }}>
                {[
                  'KPI Name & Scope', 'Canonical Formula', 'Reporting Period', 'Numerator Entity',
                  'Denominator Entity', 'Computed Result', 'Eligible Universe', 'Included Records',
                  'Excluded Records', 'Exclusion Rationale', 'Data Quality Rating', 'Source Lineage',
                  'Audit Timestamp',
                ].map((item, idx) => (
                  <div key={idx} style={{
                    display: 'flex', alignItems: 'center', gap: 8,
                    padding: '8px 10px',
                    background: 'var(--color-neutral)',
                    borderRadius: 'var(--radius-sm)',
                    border: '1px solid var(--color-border)',
                  }}>
                    <span style={{ color: '#16a34a', fontSize: 12 }}>✓</span>
                    <span style={{ fontFamily: 'var(--font-mono)', fontSize: 11, color: 'var(--color-primary)' }}>
                      {item}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* Tab: Supporting Records */}
        {activeTab === 'records' && (
          <div className="card-surface" style={{ padding: 0, overflow: 'hidden' }}>
            <div style={{ padding: '16px 20px', borderBottom: '1px solid var(--color-border)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <div>
                <span style={{ fontFamily: 'var(--font-sans)', fontSize: 15, fontWeight: 500 }}>
                  Associated Source Records
                </span>
                <span style={{ fontFamily: 'var(--font-mono)', fontSize: 11, color: '#888', marginLeft: 10 }}>
                  showing verified rows from {kpi.source}
                </span>
              </div>
              <button className="btn btn-secondary btn-xs" onClick={() => downloadCsv(`${kpi.id}-records.csv`, kpiRecords)}>Export CSV</button>
            </div>
            <div style={{ overflowX: 'auto' }}>
              <table className="table">
                <thead>
                  <tr>
                    <th>Record ID</th>
                    <th>Employee Name</th>
                    <th>Department</th>
                    <th>Date</th>
                    <th>Recorded Value</th>
                    <th>Inclusion Status</th>
                    <th>Validation</th>
                    <th>Audit Annotation</th>
                  </tr>
                </thead>
                <tbody>
                  {kpiRecords.map(r => (
                    <tr key={r.id}>
                      <td><code style={{ fontSize: 12, color: 'var(--color-primary)' }}>{r.id}</code></td>
                      <td style={{ fontWeight: 500 }}>{r.employee}</td>
                      <td>{r.department}</td>
                      <td style={{ color: '#666' }}>{r.date}</td>
                      <td>{r.value}</td>
                      <td>
                        <span className={`chip ${r.status === 'included' ? 'chip-green' : 'chip-red'}`} style={{ fontSize: 10 }}>
                          {r.status}
                        </span>
                      </td>
                      <td>
                        <span className="chip chip-neutral" style={{ fontSize: 10 }}>
                          {r.validationStatus}
                        </span>
                      </td>
                      <td style={{ color: '#888', fontSize: 12 }}>{r.note || '—'}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* Tab: Exclusions */}
        {activeTab === 'exclusions' && (
          <div className="card-surface" style={{ padding: 0, overflow: 'hidden' }}>
            <div style={{ padding: '16px 20px', borderBottom: '1px solid var(--color-border)' }}>
              <span style={{ fontFamily: 'var(--font-sans)', fontSize: 15, fontWeight: 500 }}>
                Excluded Records Ledger (FR-11)
              </span>
              <p style={{ fontFamily: 'var(--font-mono)', fontSize: 11, color: '#888', marginTop: 2 }}>
                Every removed entry is retained with explicit statutory or quality justification.
              </p>
            </div>
            <div style={{ overflowX: 'auto' }}>
              <table className="table">
                <thead>
                  <tr>
                    <th>Record ID</th>
                    <th>Employee</th>
                    <th>Recorded Status</th>
                    <th>Exclusion Rationale</th>
                    <th>Validation Flaw</th>
                    <th>Source Register</th>
                  </tr>
                </thead>
                <tbody>
                  {kpiRecords.filter(r => r.status === 'excluded').map(r => (
                    <tr key={r.id}>
                      <td><code style={{ fontSize: 12, color: 'var(--color-error)' }}>{r.id}</code></td>
                      <td style={{ fontWeight: 500 }}>{r.employee}</td>
                      <td>{r.value}</td>
                      <td style={{ color: 'var(--color-tertiary)', fontWeight: 500 }}>{r.note || 'Eligibility rule not satisfied'}</td>
                      <td><span className="chip chip-neutral" style={{ fontSize: 10 }}>{r.validationStatus}</span></td>
                      <td style={{ color: '#666' }}>{r.source}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* Tab: Trend */}
        {activeTab === 'trend' && (
          <div className="card-surface" style={{ padding: 24 }}>
            <div style={{ fontFamily: 'var(--font-mono)', fontSize: 11, color: '#888', letterSpacing: '0.08em', marginBottom: 4 }}>
              longitudinal tracking
            </div>
            <h3 style={{ fontFamily: 'var(--font-sans)', fontSize: 16, fontWeight: 500, marginBottom: 20 }}>
              6-Month Performance Comparison
            </h3>
            <ResponsiveContainer width="100%" height={260}>
              <BarChart data={historyData}>
                <CartesianGrid strokeDasharray="2 2" stroke="#d5d5ca" vertical={false} />
                <XAxis dataKey="month" stroke="#888" tick={{ fontSize: 11, fontFamily: 'Geist Mono, monospace' }} tickLine={false} />
                <YAxis domain={[0, 110]} stroke="#888" tick={{ fontSize: 11, fontFamily: 'Geist Mono, monospace' }} tickLine={false} />
                <Tooltip
                  contentStyle={{
                    background: '#232323',
                    border: 'none',
                    borderRadius: 6,
                    color: '#ffffff',
                    fontFamily: 'Geist Mono, monospace',
                    fontSize: 12,
                  }}
                />
                <Bar dataKey="target" fill="#dedede" name="Benchmark Target" radius={[2, 2, 0, 0]} />
                <Bar dataKey="value" fill="#232323" name="Actual KPI Value" radius={[2, 2, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        )}

      </div>
    </DashboardLayout>
  );
}


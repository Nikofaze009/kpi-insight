import { useEffect, useState } from 'react';
import DashboardLayout from '../../components/DashboardLayout';
import Topbar from '../../components/Topbar';
import KPICard from '../../components/KPICard';
import PublicDatasetPanel from '../../components/PublicDatasetPanel';
import RetailReplayStatus from '../../components/RetailReplayStatus';
import { kpiCards, trendData, dataQualityStats } from '../../data/mockData';
import { Link, useSearchParams } from 'react-router-dom';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';

export default function MainDashboard() {
  const [searchParams, setSearchParams] = useSearchParams();
  const periodOptions = ['Oct 2026', 'Sep 2026', 'Aug 2026', 'Q3 2026'];
  const departmentOptions = ['All Departments', 'HR', 'Sales', 'Finance', 'Operations', 'Customer Service', 'Logistics'];
  const requestedPeriod = searchParams.get('period');
  const requestedDepartment = searchParams.get('department');
  const period = periodOptions.includes(requestedPeriod) ? requestedPeriod : periodOptions[0];
  const dept = departmentOptions.includes(requestedDepartment) ? requestedDepartment : departmentOptions[0];
  const [liveKpis] = useState(() => kpiCards.map(kpi => ({ ...kpi })));
  const [liveTrend] = useState(() => trendData.map(point => ({ ...point })));
  const [publicData, setPublicData] = useState(null);
  const [publicDataError, setPublicDataError] = useState(false);

  const updateFilter = (key, value) => {
    setSearchParams(current => {
      const next = new URLSearchParams(current);
      next.set(key, value);
      return next;
    }, { replace: true });
  };

  useEffect(() => {
    let active = true;
    fetch('/api/datasets')
      .then(response => {
        if (!response.ok) throw new Error('Dataset API request failed');
        return response.json();
      })
      .then(data => { if (active) setPublicData(data); })
      .catch(() => { if (active) setPublicDataError(true); });
    return () => { active = false; };
  }, []);

  const filteredKpis = liveKpis.filter(k =>
    dept === 'All Departments' || k.department === dept
  );

  return (
    <DashboardLayout>
      <Topbar title="MIS Dashboard" subtitle={`Transparent KPI Monitoring · ${period}`} />
      <div className="page-content main-dashboard-grid">

        <RetailReplayStatus />

        <PublicDatasetPanel data={publicData} error={publicDataError} />

        {/* Filter bar */}
        <div className="dashboard-filter-row" style={{ display: 'flex', gap: 12, marginBottom: 28, flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between' }}>
          <div style={{ display: 'flex', gap: 10, alignItems: 'center', flexWrap: 'wrap' }}>
            <span style={{ fontFamily: 'var(--font-sans)', fontSize: 12, color: '#514f49', letterSpacing: '0.01em' }}>Filters</span>
            <select aria-label="Reporting period" className="select" value={period} onChange={e => updateFilter('period', e.target.value)} style={{ width: 140 }}>
              {periodOptions.map(p => <option key={p} value={p}>{p}</option>)}
            </select>
            <select aria-label="Department" className="select" value={dept} onChange={e => updateFilter('department', e.target.value)} style={{ width: 180 }}>
              {departmentOptions.map(d => <option key={d} value={d}>{d}</option>)}
            </select>
          </div>
          <div style={{ display: 'flex', gap: 8 }}>
            <Link className="btn btn-secondary btn-sm" to="/dashboard/reports">View reports</Link>
            <Link className="btn btn-primary btn-sm" to="/dashboard/kpi-config">Define KPI</Link>
          </div>
        </div>

        {/* Metric Overview Strip */}
        <div className="dashboard-metrics-grid" style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))',
          gap: 1,
          background: 'var(--color-border)',
          border: '1px solid var(--color-border)',
          borderRadius: 'var(--radius-md)',
          overflow: 'hidden',
          marginBottom: 28,
        }}>
          {[
            { label: 'monitored kpis', value: filteredKpis.length, sub: 'active indicators' },
            { label: 'on target', value: filteredKpis.filter(k => k.status === 'success').length, sub: 'meeting threshold', isGreen: true },
            { label: 'watch / attention', value: filteredKpis.filter(k => k.status === 'warning').length, sub: 'variance alert', isOrange: true },
            { label: 'source records', value: dataQualityStats.totalRecords.toLocaleString(), sub: 'centralized register' },
            { label: 'data quality score', value: `${dataQualityStats.overallScore}%`, sub: 'composite validation' },
          ].map((s, i) => (
            <div className="dashboard-metric" key={i} style={{ background: 'var(--color-surface)', padding: '16px 20px' }}>
              <div style={{ fontFamily: 'var(--font-mono)', fontSize: 11, color: '#888', letterSpacing: '0.06em', marginBottom: 6 }}>
                {s.label}
              </div>
              <div style={{
                fontFamily: 'var(--font-sans)',
                fontSize: 32,
                fontWeight: 500,
                color: s.isOrange ? 'var(--color-tertiary)' : s.isGreen ? '#16a34a' : 'var(--color-primary)',
                lineHeight: 1.1,
              }}>
                {s.value}
              </div>
              <div style={{ fontFamily: 'var(--font-mono)', fontSize: 11, color: '#aaa', marginTop: 4 }}>
                {s.sub}
              </div>
            </div>
          ))}
        </div>

        {/* KPI Grid */}
        <div className="dashboard-kpi-grid" style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(340px, 1fr))', gap: 16, marginBottom: 28 }}>
          {filteredKpis.map(kpi => (
            <KPICard key={kpi.id} kpi={kpi} to={`/dashboard/drilldown?kpi=${encodeURIComponent(kpi.id)}`} />
          ))}
        </div>

        {/* Multi-month Performance Chart */}
        <div className="card-surface dashboard-trend-panel" style={{ padding: 24, marginBottom: 28 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 20 }}>
            <div>
              <h3 style={{ fontFamily: 'var(--font-sans)', fontSize: 18, fontWeight: 500 }}>
                Six-month KPI trends
              </h3>
            </div>
            <span className="chip chip-neutral" style={{ fontSize: 11 }}>
              data source: live demo
            </span>
          </div>

          <ResponsiveContainer width="100%" height={240}>
            <LineChart data={liveTrend}>
              <CartesianGrid strokeDasharray="3 5" stroke="#d5d5ca" vertical={false} />
              <XAxis
                dataKey="month"
                stroke="#65665b"
                tick={{ fontSize: 11, fontFamily: 'Geist Mono, monospace' }}
                tickLine={false}
              />
              <YAxis
                domain={[65, 105]}
                stroke="#65665b"
                tick={{ fontSize: 11, fontFamily: 'Geist Mono, monospace' }}
                tickLine={false}
              />
              <Tooltip
                contentStyle={{
                  background: '#0c0c0b',
                  border: '1px solid #383830',
                  borderRadius: 8,
                  color: '#ffffff',
                  fontFamily: 'Geist Mono, monospace',
                  fontSize: 12,
                }}
              />
              <Line type="monotone" dataKey="attendance" stroke="#0c0c0b" strokeWidth={2.5} dot={{ r: 3, fill: '#0c0c0b' }} name="Attendance" animationDuration={450} animationEasing="ease-out" />
              <Line type="monotone" dataKey="revenue" stroke="#f05535" strokeWidth={2.5} dot={{ r: 3, fill: '#f05535' }} name="Revenue" animationDuration={450} animationEasing="ease-out" />
              <Line type="monotone" dataKey="training" stroke="#16804a" strokeWidth={2.5} dot={{ r: 3, fill: '#16804a' }} name="Training" animationDuration={450} animationEasing="ease-out" />
              <Line type="monotone" dataKey="csat" stroke="#7c7e6a" strokeWidth={2.5} dot={{ r: 3, fill: '#7c7e6a' }} name="CSAT" animationDuration={450} animationEasing="ease-out" />
            </LineChart>
          </ResponsiveContainer>

          <div style={{ display: 'flex', gap: 24, marginTop: 16, borderTop: '1px solid var(--color-border)', paddingTop: 14 }}>
            {[
              { label: 'Attendance', color: '#0c0c0b' },
              { label: 'Revenue (Watch)', color: '#f05535' },
              { label: 'Training (100%)', color: '#16804a' },
              { label: 'Customer CSAT', color: '#7c7e6a' },
            ].map((item, i) => (
              <div key={i} style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                <span style={{ width: 10, height: 2, background: item.color }} />
                <span style={{ fontFamily: 'var(--font-mono)', fontSize: 11, color: '#666' }}>{item.label}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Bottom split: DQ Summary & Quick Nav */}
        <div className="dashboard-insight-grid" style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 20 }}>
          <div className="card-surface dashboard-validation-panel" style={{ padding: 24 }}>
            <h3 style={{ fontFamily: 'var(--font-sans)', fontSize: 16, fontWeight: 500, marginBottom: 18 }}>
              Record validation
            </h3>

            {[
              { label: 'Clean / Validated Records', value: dataQualityStats.validRecords, total: dataQualityStats.totalRecords, color: '#16a34a' },
              { label: 'Excluded / Format Flagged', value: dataQualityStats.invalidRecords, total: dataQualityStats.totalRecords, color: 'var(--color-error)' },
              { label: 'Duplicate Keys Identified', value: dataQualityStats.duplicateRecords, total: dataQualityStats.totalRecords, color: 'var(--color-tertiary)' },
              { label: 'Missing Null Fields Detected', value: dataQualityStats.missingFields, total: dataQualityStats.totalRecords, color: '#6b7280' },
            ].map((item, i) => (
              <div key={i} style={{ marginBottom: 14 }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', fontFamily: 'var(--font-mono)', fontSize: 12, marginBottom: 6 }}>
                  <span style={{ color: '#666' }}>{item.label}</span>
                  <span style={{ fontWeight: 500, color: 'var(--color-primary)' }}>{item.value.toLocaleString()}</span>
                </div>
                <div className="progress-bar">
                  <div className="progress-fill" style={{ width: `${(item.value / item.total) * 100}%`, background: item.color }} />
                </div>
              </div>
            ))}
          </div>

          <div className="card-surface dashboard-module-panel" style={{ padding: 24 }}>
            <h3 style={{ fontFamily: 'var(--font-sans)', fontSize: 16, fontWeight: 500, marginBottom: 18 }}>
              Go to a workspace
            </h3>

            <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
              {[
                { title: 'Record Register', desc: 'Browse, filter and inspect underlying source records', path: '/dashboard/records', code: 'FR-03' },
                { title: 'CSV Data Import', desc: 'Ingest new batches with preliminary rule validation', path: '/dashboard/import', code: 'FR-04' },
                { title: 'Validation Findings', desc: 'Detailed log of syntax, range, and referential checks', path: '/dashboard/validation', code: 'FR-05..07' },
                { title: 'Audit Trail & Lineage', desc: 'Chronological timeline of KPI updates and calculations', path: '/dashboard/audit', code: 'Audit' },
              ].map(action => (
                <Link
                  key={action.path}
                  to={action.path}
                  className="dashboard-quick-link"
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    padding: '12px 14px',
                    border: '1px solid var(--color-border)',
                    borderRadius: 'var(--radius-sm)',
                    background: 'var(--color-neutral)',
                    cursor: 'pointer',
                    transition: 'border-color 0.15s, background 0.15s',
                  }}
                  onMouseEnter={e => {
                    e.currentTarget.style.borderColor = 'var(--color-primary)';
                    e.currentTarget.style.background = 'var(--color-surface)';
                  }}
                  onMouseLeave={e => {
                    e.currentTarget.style.borderColor = 'var(--color-border)';
                    e.currentTarget.style.background = 'var(--color-neutral)';
                  }}
                >
                  <div>
                    <div style={{ fontFamily: 'var(--font-mono)', fontSize: 13, fontWeight: 500, color: 'var(--color-primary)' }}>
                      {action.title}
                    </div>
                    <div style={{ fontFamily: 'var(--font-mono)', fontSize: 11, color: '#888' }}>
                      {action.desc}
                    </div>
                  </div>
                  <span className="chip chip-neutral" style={{ fontSize: 10 }}>{action.code}</span>
                </Link>
              ))}
            </div>
          </div>
        </div>

      </div>
    </DashboardLayout>
  );
}


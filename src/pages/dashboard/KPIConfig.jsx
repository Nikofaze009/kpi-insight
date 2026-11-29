import { useState } from 'react';
import { Link } from 'react-router-dom';
import DashboardLayout from '../../components/DashboardLayout';
import Topbar from '../../components/Topbar';
import AccessibleModal from '../../components/AccessibleModal';
import { kpiCards } from '../../data/mockData';

export default function KPIConfig() {
  const [showAdd, setShowAdd] = useState(false);
  const [configuredKpis, setConfiguredKpis] = useState(() => kpiCards.map(kpi => ({ ...kpi })));
  const [editingId, setEditingId] = useState(null);
  const [newKpi, setNewKpi] = useState({ name: '', dept: 'HR', formula: '', numeratorLabel: '', denominatorLabel: '', target: '' });

  const openEditor = kpi => {
    setEditingId(kpi?.id || null);
    setNewKpi(kpi ? { name: kpi.name, dept: kpi.department, formula: kpi.formula, numeratorLabel: kpi.numeratorLabel, denominatorLabel: kpi.denominatorLabel, target: String(kpi.target) } : { name: '', dept: 'HR', formula: '', numeratorLabel: '', denominatorLabel: '', target: '' });
    setShowAdd(true);
  };
  const saveDefinition = event => {
    event.preventDefault();
    const definition = {
      name: newKpi.name.trim(), department: newKpi.dept, formula: newKpi.formula.trim(),
      numeratorLabel: newKpi.numeratorLabel.trim(), denominatorLabel: newKpi.denominatorLabel.trim(),
      target: Number(newKpi.target), unit: '%', period: 'Monthly',
    };
    if (editingId) setConfiguredKpis(current => current.map(kpi => kpi.id === editingId ? { ...kpi, ...definition } : kpi));
    else setConfiguredKpis(current => [...current, { ...definition, id: `custom-${Date.now()}` }]);
    setShowAdd(false);
  };

  return (
    <DashboardLayout>
      <Topbar title="KPI Rules & Schema Configuration" subtitle="Rule Definitions & Eligibility Filters · FR-08" />
      <div className="page-content">

        {/* Action Header */}
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 24 }}>
          <div>
            <span style={{ fontFamily: 'var(--font-mono)', fontSize: 11, color: '#888', letterSpacing: '0.08em' }}>
              rules registry
            </span>
            <h3 style={{ fontFamily: 'var(--font-sans)', fontSize: 18, fontWeight: 500 }}>
              Configured Indicator Definitions ({configuredKpis.length})
            </h3>
          </div>
          <button className="btn btn-primary btn-sm" onClick={() => openEditor()}>
            Define New Indicator
          </button>
        </div>

        {/* KPI Config Cards */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
          {configuredKpis.map(kpi => (
            <div key={kpi.id} className="card-surface" style={{ padding: 24 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: 16, marginBottom: 16 }}>
                <div>
                  <div style={{ display: 'flex', gap: 8, alignItems: 'center', marginBottom: 6 }}>
                    <h4 style={{ fontFamily: 'var(--font-sans)', fontSize: 16, fontWeight: 500, color: 'var(--color-primary)' }}>
                      {kpi.name}
                    </h4>
                    <span className="chip chip-neutral" style={{ fontSize: 10 }}>{kpi.department}</span>
                    <span className="chip chip-neutral" style={{ fontSize: 10 }}>{kpi.id}</span>
                  </div>
                  <div style={{ fontFamily: 'var(--font-mono)', fontSize: 12, color: '#666' }}>
                    Formula: <code style={{ color: 'var(--color-primary)', fontWeight: 500 }}>{kpi.formula}</code>
                  </div>
                </div>

                <div style={{ display: 'flex', gap: 6 }}>
                  <button className="btn btn-secondary btn-xs" onClick={() => openEditor(kpi)}>Edit Definition</button>
                  <Link className="btn btn-secondary btn-xs" to={`/dashboard/drilldown?kpi=${encodeURIComponent(kpi.id)}`}>View Lineage</Link>
                </div>
              </div>

              {/* Grid of properties */}
              <div style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))',
                gap: 1,
                background: 'var(--color-border)',
                border: '1px solid var(--color-border)',
                borderRadius: 'var(--radius-sm)',
                overflow: 'hidden',
                marginBottom: 16,
              }}>
                {[
                  { label: 'Numerator Definition', val: kpi.numeratorLabel },
                  { label: 'Denominator Definition', val: kpi.denominatorLabel },
                  { label: 'Target Benchmark', val: `${kpi.target}${kpi.unit}` },
                  { label: 'Reporting Cadence', val: kpi.period },
                ].map((item, idx) => (
                  <div key={idx} style={{ background: 'var(--color-surface)', padding: '12px 14px' }}>
                    <div style={{ fontFamily: 'var(--font-mono)', fontSize: 10, color: '#888', marginBottom: 3 }}>
                      {item.label}
                    </div>
                    <div style={{ fontFamily: 'var(--font-mono)', fontSize: 12, fontWeight: 500, color: 'var(--color-primary)' }}>
                      {item.val}
                    </div>
                  </div>
                ))}
              </div>

              {/* Inclusions rules block */}
              <div style={{
                background: 'var(--color-neutral)',
                border: '1px solid var(--color-border)',
                borderRadius: 'var(--radius-sm)',
                padding: '12px 14px',
              }}>
                <div style={{ fontFamily: 'var(--font-mono)', fontSize: 10, color: '#888', letterSpacing: '0.08em', marginBottom: 8 }}>
                  declarative inclusion constraints (FR-10)
                </div>
                <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
                  {[
                    'status IN (Present, WFH)',
                    'is_active = TRUE',
                    'employment_type != Contract',
                    'record_date BETWEEN period_start AND period_end',
                  ].map((rule, idx) => (
                    <span
                      key={idx}
                      style={{
                        fontFamily: 'var(--font-mono)',
                        fontSize: 11,
                        padding: '4px 8px',
                        background: 'var(--color-surface)',
                        border: '1px solid var(--color-border)',
                        borderRadius: 'var(--radius-sm)',
                        color: 'var(--color-primary)',
                      }}
                    >
                      {rule}
                    </span>
                  ))}
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* Modal */}
        {showAdd && (
          <AccessibleModal title={editingId ? 'Edit Indicator Definition' : 'Define New Indicator'} onClose={() => setShowAdd(false)}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 }}>
                <h3 style={{ fontFamily: 'var(--font-sans)', fontSize: 18, fontWeight: 500 }}>
                  {editingId ? 'Edit Indicator Definition' : 'Define New Indicator'}
                </h3>
                <button type="button" aria-label="Close indicator dialog" onClick={() => setShowAdd(false)} style={{ fontSize: 18, color: '#888', cursor: 'pointer' }}>✕</button>
              </div>

              <form onSubmit={saveDefinition} style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
                {[
                  { label: 'Indicator Name', key: 'name', placeholder: 'e.g. Attendance Rate' },
                  { label: 'Canonical Formula', key: 'formula', placeholder: 'Present / Eligible × 100' },
                  { label: 'Numerator Entity Description', key: 'numeratorLabel', placeholder: 'Present Employees' },
                  { label: 'Denominator Entity Description', key: 'denominatorLabel', placeholder: 'Eligible Population' },
                  { label: 'Benchmark Target (%)', key: 'target', placeholder: '95.0' },
                ].map(f => (
                  <div key={f.key}>
                    <label htmlFor={`kpi-${f.key}`} style={{ fontFamily: 'var(--font-mono)', fontSize: 12, color: '#888', display: 'block', marginBottom: 6 }}>
                      {f.label}
                    </label>
                    <input
                      className="input"
                      id={`kpi-${f.key}`}
                      name={f.key}
                      type={f.key === 'target' ? 'number' : 'text'}
                      min={f.key === 'target' ? 0 : undefined}
                      step={f.key === 'target' ? 'any' : undefined}
                      autoComplete="off"
                      placeholder={f.placeholder}
                      required
                      value={newKpi[f.key]}
                      onChange={e => setNewKpi(k => ({ ...k, [f.key]: e.target.value }))}
                    />
                  </div>
                ))}

                <div>
                  <label htmlFor="kpi-department" style={{ fontFamily: 'var(--font-mono)', fontSize: 12, color: '#888', display: 'block', marginBottom: 6 }}>
                    Department Domain
                  </label>
                  <select
                    className="select"
                    id="kpi-department"
                    name="department"
                    style={{ width: '100%' }}
                    value={newKpi.dept}
                    onChange={e => setNewKpi(k => ({ ...k, dept: e.target.value }))}
                  >
                    {['HR', 'Sales', 'Finance', 'Operations', 'Logistics', 'Customer Service'].map(d => <option key={d} value={d}>{d}</option>)}
                  </select>
                </div>

                <div style={{ display: 'flex', gap: 10, marginTop: 12 }}>
                  <button type="button" className="btn btn-secondary btn-sm" style={{ flex: 1 }} onClick={() => setShowAdd(false)}>
                    Cancel
                  </button>
                  <button type="submit" className="btn btn-primary btn-sm" style={{ flex: 1 }}>
                    Save Definition
                  </button>
                </div>
              </form>
          </AccessibleModal>
        )}

      </div>
    </DashboardLayout>
  );
}

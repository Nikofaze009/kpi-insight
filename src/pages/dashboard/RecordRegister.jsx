import { useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import DashboardLayout from '../../components/DashboardLayout';
import Topbar from '../../components/Topbar';
import AccessibleModal from '../../components/AccessibleModal';
import { downloadCsv } from '../../utils/downloadCsv';
import { records } from '../../data/mockData';

export default function RecordRegister() {
  const [searchParams, setSearchParams] = useSearchParams();
  const search = searchParams.get('search') || '';
  const statusFilter = searchParams.get('status') || 'all';
  const deptFilter = searchParams.get('department') || 'all';
  const [showAdd, setShowAdd] = useState(false);
  const [newRecord, setNewRecord] = useState({ employee: '', department: 'HR', date: '', value: '', source: 'Manual' });
  const [addedRecords, setAddedRecords] = useState([]);

  const updateFilter = (key, value) => setSearchParams(current => {
    const next = new URLSearchParams(current);
    if (value && value !== 'all') next.set(key, value);
    else next.delete(key);
    return next;
  }, { replace: true });

  const allRecords = [...records, ...addedRecords, ...Array.from({ length: 15 }, (_, i) => ({
    id: `REC-${String(i + 11).padStart(3, '0')}`,
    employee: ['Sachin Tendulkar', 'Virat Kohli', 'Rohit Sharma', 'MS Dhoni', 'Kapil Dev'][i % 5],
    department: ['HR', 'Sales', 'Finance', 'Operations', 'Logistics'][i % 5],
    date: `2026-10-${String((i % 28) + 1).padStart(2, '0')}`,
    status: i % 4 === 0 ? 'excluded' : 'included',
    value: i % 4 === 0 ? 'Absent' : 'Present',
    kpi: 'attendance',
    validationStatus: i % 7 === 0 ? 'invalid' : 'valid',
    source: 'HRMS Ingest',
    note: i % 4 === 0 ? 'Absence notice unverified' : '',
  }))];

  const saveRecord = event => {
    event.preventDefault();
    setAddedRecords(current => [{
      ...newRecord,
      id: `REC-NEW-${String(current.length + 1).padStart(3, '0')}`,
      status: 'included',
      kpi: 'attendance',
      validationStatus: 'valid',
      note: '',
    }, ...current]);
    setNewRecord({ employee: '', department: 'HR', date: '', value: '', source: 'Manual' });
    setShowAdd(false);
  };

  const filtered = allRecords.filter(r => {
    const matchSearch = !search || r.employee.toLowerCase().includes(search.toLowerCase()) || r.id.toLowerCase().includes(search.toLowerCase());
    const matchStatus = statusFilter === 'all' || r.status === statusFilter;
    const matchDept = deptFilter === 'all' || r.department === deptFilter;
    return matchSearch && matchStatus && matchDept;
  });

  return (
    <DashboardLayout>
      <Topbar title="Centralized Record Register" subtitle="Source Ledger & Provenance · FR-03" />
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
            { label: 'total registered', val: allRecords.length },
            { label: 'kpi eligible (included)', val: allRecords.filter(r => r.status === 'included').length, isGreen: true },
            { label: 'flagged (excluded)', val: allRecords.filter(r => r.status === 'excluded').length, isError: true },
            { label: 'passed validation', val: allRecords.filter(r => r.validationStatus === 'valid').length },
            { label: 'validation issues', val: allRecords.filter(r => r.validationStatus !== 'valid').length, isOrange: true },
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

        {/* Filter Controls */}
        <div style={{ display: 'flex', gap: 12, marginBottom: 20, flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between' }}>
          <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap', alignItems: 'center' }}>
            <div style={{ position: 'relative' }}>
              <label className="sr-only" htmlFor="record-search">Search records by name or ID</label>
              <input
                id="record-search"
                name="search"
                type="search"
                autoComplete="off"
                aria-label="Search records by name or ID"
                className="input"
                style={{ width: 240, paddingLeft: 32, height: 38 }}
                placeholder="Search by name or ID…"
                value={search}
                onChange={e => updateFilter('search', e.target.value)}
              />
              <span style={{ position: 'absolute', left: 10, top: '50%', transform: 'translateY(-50%)', color: '#999', fontSize: 13 }}>⌕</span>
            </div>
            <select aria-label="Filter by record status" className="select" value={statusFilter} onChange={e => updateFilter('status', e.target.value)}>
              <option value="all">all statuses</option>
              <option value="included">included only</option>
              <option value="excluded">excluded only</option>
            </select>
            <select aria-label="Filter by department" className="select" value={deptFilter} onChange={e => updateFilter('department', e.target.value)}>
              <option value="all">all departments</option>
              {['HR', 'Sales', 'Finance', 'Operations', 'Logistics'].map(d => <option key={d} value={d}>{d}</option>)}
            </select>
          </div>

          <div style={{ display: 'flex', gap: 8 }}>
            <button className="btn btn-secondary btn-sm" onClick={() => downloadCsv('kpi-insight-records.csv', filtered)}>Export CSV</button>
            <button className="btn btn-primary btn-sm" onClick={() => setShowAdd(true)}>+ add record</button>
          </div>
        </div>

        {/* Record Table */}
        <div className="card-surface" style={{ padding: 0, overflow: 'hidden' }}>
          <div style={{ overflowX: 'auto' }}>
            <table className="table" aria-label="Filtered source records">
              <caption className="sr-only">Source records matching the current search and filters</caption>
              <thead>
                <tr>
                  <th>Record ID</th>
                  <th>Employee / Unit</th>
                  <th>Department</th>
                  <th>Observation Date</th>
                  <th>Value</th>
                  <th>Inclusion State</th>
                  <th>Validation</th>
                  <th>Source Feed</th>
                  <th>Lineage Note</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map(r => (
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
                    <td style={{ color: '#666' }}>{r.source}</td>
                    <td style={{ color: '#888', fontSize: 12, maxWidth: 180 }}>{r.note || '—'}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div style={{
            padding: '12px 20px',
            borderTop: '1px solid var(--color-border)',
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            fontFamily: 'var(--font-mono)',
            fontSize: 12,
            color: '#888',
          }}>
            <span>Displaying {filtered.length} of {allRecords.length} records in register</span>
            <span>{filtered.length ? 'All matching records shown' : 'No matching records'}</span>
          </div>
        </div>

        {/* Add Record Modal */}
        {showAdd && (
          <AccessibleModal title="Add Record to Register" onClose={() => setShowAdd(false)}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 }}>
                <h3 style={{ fontFamily: 'var(--font-sans)', fontSize: 18, fontWeight: 500 }}>
                  Add Record to Register
                </h3>
                <button type="button" aria-label="Close add record dialog" onClick={() => setShowAdd(false)} style={{ fontSize: 18, color: '#888', cursor: 'pointer' }}>✕</button>
              </div>

              <form onSubmit={saveRecord} style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
                {[
                  { label: 'Employee Name / Identifier', key: 'employee', type: 'text', placeholder: 'e.g. Priya Sharma' },
                  { label: 'Observation Date', key: 'date', type: 'date' },
                  { label: 'Reported Metric Value', key: 'value', type: 'text', placeholder: 'Present, Absent, etc.' },
                ].map(f => (
                  <div key={f.key}>
                    <label htmlFor={`record-${f.key}`} style={{ fontFamily: 'var(--font-mono)', fontSize: 12, color: '#888', display: 'block', marginBottom: 6 }}>
                      {f.label}
                    </label>
                    <input
                      className="input"
                      id={`record-${f.key}`}
                      name={f.key}
                      type={f.type}
                      autoComplete={f.key === 'employee' ? 'off' : undefined}
                      placeholder={f.placeholder}
                      value={newRecord[f.key]}
                      required
                      onChange={e => setNewRecord(r => ({ ...r, [f.key]: e.target.value }))}
                    />
                  </div>
                ))}

                <div>
                  <label htmlFor="record-department" style={{ fontFamily: 'var(--font-mono)', fontSize: 12, color: '#888', display: 'block', marginBottom: 6 }}>
                    Department
                  </label>
                  <select
                    className="select"
                    id="record-department"
                    name="department"
                    style={{ width: '100%' }}
                    value={newRecord.department}
                    onChange={e => setNewRecord(r => ({ ...r, department: e.target.value }))}
                  >
                    {['HR', 'Sales', 'Finance', 'Operations', 'Logistics'].map(d => <option key={d} value={d}>{d}</option>)}
                  </select>
                </div>

                <div style={{ display: 'flex', gap: 10, marginTop: 12 }}>
                  <button type="button" className="btn btn-secondary btn-sm" style={{ flex: 1 }} onClick={() => setShowAdd(false)}>
                    Cancel
                  </button>
                  <button type="submit" className="btn btn-primary btn-sm" style={{ flex: 1 }}>
                    Save Record
                  </button>
                </div>
              </form>
          </AccessibleModal>
        )}

      </div>
    </DashboardLayout>
  );
}

import { useSearchParams } from 'react-router-dom';
import DashboardLayout from '../../components/DashboardLayout';
import Topbar from '../../components/Topbar';
import { downloadCsv } from '../../utils/downloadCsv';
import { auditLog } from '../../data/mockData';

export default function AuditLog() {
  const [searchParams, setSearchParams] = useSearchParams();
  const search = searchParams.get('search') || '';
  const actionFilter = searchParams.get('action') || 'all';
  const extendedLog = [
    ...auditLog,
    { id: 'AL-006', action: 'User Session', user: 'Manager (Sales)', timestamp: '2026-11-01 09:00:00', detail: 'Authenticated via corporate single sign-on from 192.168.1.42' },
    { id: 'AL-007', action: 'Validation Run', user: 'Daemon Worker', timestamp: '2026-10-31 23:00:00', detail: 'Scheduled nightly integrity sweep completed — 4 syntax issues flagged' },
    { id: 'AL-008', action: 'Record Updated', user: 'MIS Staff', timestamp: '2026-10-31 14:30:00', detail: 'REC-003 exclusion rationale updated from Medical to Approved Leave' },
    { id: 'AL-009', action: 'KPI Calculated', user: 'System Worker', timestamp: '2026-10-30 09:00:00', detail: 'Full monthly reconciliation run completed for period September 2026' },
  ];
  const filteredLog = extendedLog.filter(log => {
    const query = search.trim().toLowerCase();
    const matchesSearch = !query || `${log.id} ${log.action} ${log.user} ${log.detail}`.toLowerCase().includes(query);
    return matchesSearch && (actionFilter === 'all' || log.action === actionFilter);
  });
  const updateFilter = (key, value) => setSearchParams(current => {
    const next = new URLSearchParams(current);
    if (!value || value === 'all') next.delete(key);
    else next.set(key, value);
    return next;
  }, { replace: true });

  return (
    <DashboardLayout>
      <Topbar title="Provenance & Audit Ledger" subtitle="Event Lineage & System Actions · Non-Repudiation" />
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
            { label: 'logged events', val: extendedLog.length },
            { label: 'today events', val: '4' },
            { label: 'distinct actors', val: '4' },
            { label: 'immutability index', val: '100%', isGreen: true },
          ].map((s, i) => (
            <div key={i} style={{ background: 'var(--color-surface)', padding: '14px 18px' }}>
              <div style={{ fontFamily: 'var(--font-mono)', fontSize: 11, color: '#888', letterSpacing: '0.06em', marginBottom: 4 }}>
                {s.label}
              </div>
              <div style={{
                fontFamily: 'var(--font-sans)',
                fontSize: 24,
                fontWeight: 500,
                color: s.isGreen ? '#16a34a' : 'var(--color-primary)',
              }}>
                {s.val}
              </div>
            </div>
          ))}
        </div>

        {/* Filter controls */}
        <div style={{ display: 'flex', gap: 10, marginBottom: 20, justifyContent: 'space-between', flexWrap: 'wrap' }}>
          <div style={{ display: 'flex', gap: 10 }}>
            <input id="audit-search" name="search" type="search" autoComplete="off" aria-label="Search audit events" className="input" style={{ width: 220, height: 38 }} placeholder="Search audit events…" value={search} onChange={e => updateFilter('search', e.target.value)} />
            <select aria-label="Filter audit action" className="select" value={actionFilter} onChange={e => updateFilter('action', e.target.value)}>
              <option value="all">All logged actions</option>
              {[...new Set(extendedLog.map(log => log.action))].map(action => <option key={action} value={action}>{action}</option>)}
            </select>
          </div>
          <button className="btn btn-secondary btn-sm" onClick={() => downloadCsv('kpi-insight-audit-log.csv', filteredLog)}>Export Log CSV</button>
        </div>

        {/* Event Timeline Table */}
        <div className="card-surface" style={{ padding: 0, overflow: 'hidden' }}>
          <div style={{ padding: '16px 20px', borderBottom: '1px solid var(--color-border)' }}>
            <span style={{ fontFamily: 'var(--font-sans)', fontSize: 15, fontWeight: 500 }}>
              Chronological Audit Trail
            </span>
          </div>

          <div>
            {filteredLog.length ? filteredLog.map((log, i) => (
              <div
                key={log.id}
                style={{
                  display: 'flex',
                  gap: 16,
                  padding: '16px 20px',
                  borderBottom: i < extendedLog.length - 1 ? '1px solid var(--color-border)' : 'none',
                  alignItems: 'flex-start',
                }}
              >
                <div style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  width: 24,
                  height: 24,
                  borderRadius: 'var(--radius-full)',
                  background: 'var(--color-neutral)',
                  border: '1px solid var(--color-border)',
                  fontSize: 10,
                  fontFamily: 'var(--font-mono)',
                  color: 'var(--color-primary)',
                  marginTop: 2,
                  flexShrink: 0,
                }}>
                  {i + 1}
                </div>

                <div style={{ flex: 1 }}>
                  <div style={{ display: 'flex', gap: 10, alignItems: 'center', marginBottom: 4, flexWrap: 'wrap' }}>
                    <span className="chip chip-neutral" style={{ fontSize: 11, padding: '2px 8px' }}>
                      {log.action}
                    </span>
                    <code style={{ fontSize: 11, color: '#888' }}>{log.id}</code>
                    <span style={{ fontFamily: 'var(--font-mono)', fontSize: 11, color: '#888', marginLeft: 'auto' }}>
                      actor: {log.user} · {log.timestamp}
                    </span>
                  </div>
                  <p style={{ fontFamily: 'var(--font-mono)', fontSize: 13, color: '#444', lineHeight: 1.6 }}>
                    {log.detail}
                  </p>
                </div>
              </div>
            )) : <p className="empty-state" role="status">No audit events match these filters.</p>}
          </div>
        </div>

      </div>
    </DashboardLayout>
  );
}

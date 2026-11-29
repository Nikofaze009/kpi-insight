import { Link, useLocation } from 'react-router-dom';
import BrandMark from './BrandMark';

const navGroups = [
  {
    section: null,
    items: [
      { path: '/dashboard', label: 'overview' },
      { path: '/dashboard/kpis', label: 'kpi monitor' },
    ],
  },
  {
    section: 'records',
    items: [
      { path: '/dashboard/records', label: 'register' },
      { path: '/dashboard/import', label: 'import' },
      { path: '/dashboard/validation', label: 'validation' },
    ],
  },
  {
    section: 'analysis',
    items: [
      { path: '/dashboard/drilldown', label: 'drill-down' },
      { path: '/dashboard/exclusions', label: 'exclusions' },
      { path: '/dashboard/quality', label: 'data quality' },
    ],
  },
  {
    section: 'output',
    items: [
      { path: '/dashboard/reports', label: 'reports' },
      { path: '/dashboard/audit', label: 'audit log' },
    ],
  },
  {
    section: 'admin',
    items: [
      { path: '/dashboard/kpi-config', label: 'kpi config' },
      { path: '/dashboard/users', label: 'users' },
    ],
  },
];

export default function Sidebar({ open, compact, onNavigate }) {
  const { pathname } = useLocation();

  return (
    <aside id="dashboard-sidebar" className={`sidebar dashboard-sidebar${open ? ' open' : ''}`} inert={compact && !open} aria-hidden={compact && !open}>
      {/* Logo */}
      <div className="dashboard-brand-block" style={{ padding: '20px 20px 16px', borderBottom: '1px solid var(--color-border)' }}>
        <Link to="/" style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <BrandMark className="dashboard-brand-mark" />
          <span className="dashboard-brand-name" style={{ fontFamily: 'var(--font-sans)', fontSize: 15, fontWeight: 500, color: 'var(--color-primary)' }}>KPI-Insight</span>
        </Link>
        <div className="dashboard-brand-caption" style={{ marginTop: 8, fontFamily: 'var(--font-mono)', fontSize: 11, color: '#999', letterSpacing: '0.08em' }}>
          transparent mis reporting
        </div>
      </div>

      {/* Nav */}
      <nav className="dashboard-nav" style={{ padding: '12px 0', flex: 1 }}>
        {navGroups.map((group, gi) => (
          <div key={gi} style={{ marginBottom: 4 }}>
            {group.section && (
              <div style={{
                fontFamily: 'var(--font-mono)', fontSize: 11,
                letterSpacing: '0.08em', color: '#999',
                padding: '12px 20px 4px',
              }}>{group.section}</div>
            )}
            {group.items.map(item => {
              const active = pathname === item.path;
              return (
                <Link key={item.path} to={item.path} onClick={onNavigate} aria-current={active ? 'page' : undefined}>
                  <div style={{
                    display: 'flex', alignItems: 'center', gap: 10,
                    padding: '8px 20px',
                    fontFamily: 'var(--font-mono)',
                    fontSize: 13,
                    letterSpacing: '0.02em',
                    color: active ? 'var(--color-primary)' : '#888',
                    fontWeight: active ? 500 : 400,
                    background: active ? 'var(--color-neutral)' : 'transparent',
                    borderLeft: active ? '2px solid var(--color-tertiary)' : '2px solid transparent',
                    transition: 'background-color 0.12s, color 0.12s, border-color 0.12s',
                    marginLeft: 2,
                  }}>
                    {active && (
                      <span className="status-dot status-dot-orange" style={{ width: 5, height: 5, flexShrink: 0 }} />
                    )}
                    {item.label}
                  </div>
                </Link>
              );
            })}
          </div>
        ))}
      </nav>

      {/* User */}
      <div className="dashboard-user" style={{ padding: '16px 20px', borderTop: '1px solid var(--color-border)' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <div style={{
            width: 28, height: 28, borderRadius: 'var(--radius-full)',
            background: 'var(--color-secondary)',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            fontFamily: 'var(--font-mono)', fontSize: 11, fontWeight: 500,
            color: 'var(--color-primary)',
          }}>A</div>
          <div>
            <div style={{ fontFamily: 'var(--font-mono)', fontSize: 12, color: 'var(--color-primary)' }}>admin</div>
            <div style={{ fontFamily: 'var(--font-mono)', fontSize: 11, color: '#999', letterSpacing: '0.04em' }}>administrator</div>
          </div>
        </div>
      </div>
    </aside>
  );
}

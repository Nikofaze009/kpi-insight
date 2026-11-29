import { useContext, useState } from 'react';
import { Bell, Menu, X } from 'lucide-react';
import { DashboardNavContext } from './DashboardNavContext';

export default function Topbar({ title, subtitle }) {
  const [notificationsOpen, setNotificationsOpen] = useState(false);
  const { navOpen, setNavOpen } = useContext(DashboardNavContext);

  return (
    <>
    <header className="topbar dashboard-topbar" style={{ justifyContent: 'space-between', gap: 16 }}>
      {/* Left: title */}
      <div style={{ display: 'flex', alignItems: 'baseline', gap: 12 }}>
        <button
          className="dashboard-menu-toggle"
          type="button"
          aria-label={navOpen ? 'Close navigation' : 'Open navigation'}
          aria-expanded={navOpen}
          aria-controls="dashboard-sidebar"
          onClick={() => setNavOpen(open => !open)}
        >
          {navOpen ? <X size={19} aria-hidden="true" /> : <Menu size={19} aria-hidden="true" />}
        </button>
        <h1 style={{
          margin: 0,
          fontFamily: 'var(--font-sans)', fontSize: 16, fontWeight: 500,
          color: 'var(--color-primary)',
        }}>{title}</h1>
        {subtitle && (
          <span className="dashboard-topbar-subtitle" style={{
            fontFamily: 'var(--font-mono)', fontSize: 11,
            color: '#999', letterSpacing: '0.06em',
          }}>{subtitle}</span>
        )}
      </div>

      {/* Right: status and account */}
      <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
        {/* Period chip */}
        <span className="chip chip-neutral" style={{ fontSize: 11 }}>oct 2026</span>

        {/* Notification */}
        <div style={{ position: 'relative' }}>
          <button type="button" className="topbar-notifications" aria-label="Notifications" aria-expanded={notificationsOpen} aria-controls="notification-panel" onClick={() => setNotificationsOpen(open => !open)} style={{
            width: 36, height: 36, borderRadius: 'var(--radius-md)',
            background: 'var(--color-neutral)', border: '1px solid var(--color-border)',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            color: 'var(--color-primary)', fontSize: 14, cursor: 'pointer', position: 'relative',
          }}>
            <Bell size={16} aria-hidden="true" />
          </button>
          <div id="notification-panel" hidden={!notificationsOpen} className="notification-panel" aria-live="polite">
            <strong>Notifications</strong>
            <span>You’re all caught up.</span>
          </div>
        </div>

        {/* Avatar */}
        <div style={{
          width: 28, height: 28, borderRadius: 'var(--radius-full)',
          background: 'var(--color-secondary)',
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          fontFamily: 'var(--font-mono)', fontSize: 11,
          color: 'var(--color-primary)',
        }}>A</div>
      </div>
    </header>
    <p className="dashboard-demo-banner" role="note">Demo mode: KPI and record figures are examples. Changes are not saved to a business account.</p>
    </>
  );
}

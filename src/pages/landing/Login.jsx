import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';

export default function Login() {
  const [form, setForm] = useState({ email: 'admin@kpi-insight.in', password: 'demo123', role: 'admin' });
  const navigate = useNavigate();

  const handleSubmit = (e) => {
    e.preventDefault();
    navigate('/dashboard');
  };

  const demoRoles = [
    { key: 'admin', label: 'administrator', email: 'admin@kpi-insight.in', access: 'full access' },
    { key: 'mis', label: 'mis staff', email: 'mis@kpi-insight.in', access: 'records + reports' },
    { key: 'manager', label: 'manager', email: 'manager@kpi-insight.in', access: 'read-only + reports' },
  ];

  return (
    <div className="login-screen" style={{ minHeight: '100vh', background: 'var(--color-neutral)', display: 'grid', placeItems: 'center', padding: '24px' }}>
      <div className="login-content" style={{ width: '100%', maxWidth: 440 }}>
        {/* Logo */}
        <div style={{ textAlign: 'center', marginBottom: 40 }}>
          <div style={{
            width: 40, height: 40, borderRadius: 'var(--radius-md)', margin: '0 auto 16px',
            background: 'var(--color-primary)',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
          }}>
            <div style={{ width: 12, height: 12, borderRadius: '50%', background: 'var(--color-tertiary)' }} />
          </div>
          <h1 style={{ fontFamily: 'var(--font-sans)', fontSize: 24, fontWeight: 500, color: 'var(--color-primary)' }}>
            KPI-Insight
          </h1>
          <p style={{ fontFamily: 'var(--font-mono)', fontSize: 12, color: '#888', marginTop: 6, letterSpacing: '0.04em' }}>
            Transparent MIS reporting
          </p>
        </div>

        {/* Card */}
        <div style={{ background: 'var(--color-surface)', border: '1px solid var(--color-border)', borderRadius: 'var(--radius-lg)', padding: 'var(--space-gutter)' }}>

          {/* Quick role select */}
          <div style={{ marginBottom: 24 }}>
            <div style={{ fontFamily: 'var(--font-sans)', fontSize: 14, color: '#514f49', marginBottom: 10 }}>
              Choose a demo role
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 1, border: '1px solid var(--color-border)', borderRadius: 'var(--radius-md)', overflow: 'hidden' }}>
              {demoRoles.map(r => (
                <button key={r.key}
                  onClick={() => setForm(f => ({ ...f, role: r.key, email: r.email }))}
                  type="button"
                  aria-pressed={form.role === r.key}
                  className="demo-role-button"
                  style={{
                    display: 'flex', justifyContent: 'space-between', alignItems: 'center',
                    minHeight: 60, padding: '12px 16px', background: form.role === r.key ? 'var(--color-neutral)' : 'var(--color-surface)',
                    border: 'none', cursor: 'pointer', borderLeft: `3px solid ${form.role === r.key ? 'var(--color-tertiary)' : 'transparent'}`,
                    transition: 'background-color 0.12s, border-color 0.12s, color 0.12s',
                  }}
                >
                  <div style={{ textAlign: 'left' }}>
                    <div style={{ fontFamily: 'var(--font-sans)', fontSize: 14, fontWeight: 600, color: 'var(--color-primary)' }}>{r.label}</div>
                    <div style={{ fontFamily: 'var(--font-sans)', fontSize: 12, color: '#625f57' }}>{r.email}</div>
                  </div>
                  <span style={{ fontFamily: 'var(--font-sans)', fontSize: 12, color: '#514f49' }}>{r.access}</span>
                </button>
              ))}
            </div>
          </div>

          <div style={{ height: 1, background: 'var(--color-border)', marginBottom: 24 }} />

          <form onSubmit={handleSubmit}>
            <div style={{ marginBottom: 14 }}>
              <label htmlFor="login-email" style={{ fontFamily: 'var(--font-sans)', fontSize: 14, fontWeight: 500, color: '#514f49', display: 'block', marginBottom: 6 }}>
                Email
              </label>
              <input
                className="input"
                id="login-email"
                name="email"
                type="email"
                autoComplete="username"
                spellCheck={false}
                value={form.email}
                onChange={e => setForm(f => ({ ...f, email: e.target.value }))}
                required
              />
            </div>
            <div style={{ marginBottom: 24 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 6 }}>
                <label htmlFor="login-password" style={{ fontFamily: 'var(--font-sans)', fontSize: 14, fontWeight: 500, color: '#514f49' }}>Password</label>
                <span style={{ fontFamily: 'var(--font-sans)', fontSize: 12, color: '#625f57' }}>Recovery unavailable in demo</span>
              </div>
              <input
                className="input"
                id="login-password"
                name="password"
                type="password"
                autoComplete="current-password"
                value={form.password}
                onChange={e => setForm(f => ({ ...f, password: e.target.value }))}
                required
              />
            </div>

            <button
              type="submit"
              className="btn btn-primary"
              style={{ width: '100%', letterSpacing: '0.04em' }}
            >
              Enter Demo Dashboard →
            </button>
          </form>

          <div style={{ textAlign: 'center', marginTop: 20 }}>
            <span style={{ fontFamily: 'var(--font-sans)', fontSize: 13, color: '#514f49' }}>
              Demo password: <code style={{ color: 'var(--color-primary)', background: 'var(--color-neutral)', padding: '1px 6px', borderRadius: 4 }}>demo123</code>
            </span>
          </div>
        </div>

        <div style={{ textAlign: 'center', marginTop: 20 }}>
          <Link to="/" style={{ fontFamily: 'var(--font-sans)', fontSize: 14, color: '#514f49', textDecoration: 'underline' }}>← Back to home</Link>
        </div>
      </div>

    </div>
  );
}

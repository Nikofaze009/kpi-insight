import { useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import DashboardLayout from '../../components/DashboardLayout';
import Topbar from '../../components/Topbar';
import AccessibleModal from '../../components/AccessibleModal';

const initialUsers = [
  { id: 'U001', name: 'Admin Operator', email: 'admin@kpi-insight.in', role: 'Administrator', status: 'active', lastLogin: '2026-11-04 09:00', dept: 'IT Operations' },
  { id: 'U002', name: 'Priya Sharma', email: 'priya.sharma@kpi-insight.in', role: 'MIS Staff', status: 'active', lastLogin: '2026-11-04 08:30', dept: 'HR & People' },
  { id: 'U003', name: 'Rahul Manager', email: 'rahul.m@kpi-insight.in', role: 'Manager', status: 'active', lastLogin: '2026-11-03 17:00', dept: 'Sales Performance' },
  { id: 'U004', name: 'Ananya Finance', email: 'ananya.f@kpi-insight.in', role: 'Manager', status: 'inactive', lastLogin: '2026-10-28 10:00', dept: 'Financial Control' },
  { id: 'U005', name: 'Deepak Ops', email: 'deepak.ops@kpi-insight.in', role: 'MIS Staff', status: 'active', lastLogin: '2026-11-04 07:45', dept: 'Operations' },
];

export default function UserManagement() {
  const [showAdd, setShowAdd] = useState(false);
  const [users, setUsers] = useState(initialUsers);
  const [searchParams, setSearchParams] = useSearchParams();
  const search = searchParams.get('search') || '';
  const [editingUser, setEditingUser] = useState(null);
  const [userForm, setUserForm] = useState({ name: '', email: '', password: '', role: 'MIS Staff', dept: 'HR' });

  const openUserForm = user => {
    setEditingUser(user || null);
    setUserForm(user ? { name: user.name, email: user.email, password: '', role: user.role, dept: user.dept } : { name: '', email: '', password: '', role: 'MIS Staff', dept: 'HR' });
    setShowAdd(true);
  };
  const saveUser = event => {
    event.preventDefault();
    if (editingUser) {
      setUsers(current => current.map(user => user.id === editingUser.id ? { ...user, name: userForm.name, email: userForm.email, role: userForm.role, dept: userForm.dept } : user));
    } else {
      setUsers(current => [{ id: `U-LOCAL-${crypto.randomUUID()}`, name: userForm.name, email: userForm.email, role: userForm.role, status: 'active', lastLogin: 'Never', dept: userForm.dept }, ...current]);
    }
    setShowAdd(false);
  };
  const updateSearch = value => setSearchParams(current => {
    const next = new URLSearchParams(current);
    if (value) next.set('search', value);
    else next.delete('search');
    return next;
  }, { replace: true });

  const filtered = users.filter(u =>
    !search || u.name.toLowerCase().includes(search.toLowerCase()) || u.email.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <DashboardLayout>
      <Topbar title="Role-Based Access Control (RBAC)" subtitle="Authentication & Privileges · FR-01 · FR-02" />
      <div className="page-content">
        <p role="note" style={{ color: '#777', fontSize: 12, marginBottom: 14 }}>Demo changes are held locally and reset on refresh. No user service is connected.</p>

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
            { label: 'total accounts', val: users.length },
            { label: 'administrators', val: users.filter(u => u.role === 'Administrator').length },
            { label: 'mis staff', val: users.filter(u => u.role === 'MIS Staff').length },
            { label: 'department managers', val: users.filter(u => u.role === 'Manager').length },
            { label: 'active sessions', val: users.filter(u => u.status === 'active').length, isGreen: true },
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

        {/* Role Matrix */}
        <div className="card-surface" style={{ padding: 0, overflow: 'hidden', marginBottom: 24 }}>
          <div style={{ padding: '16px 20px', borderBottom: '1px solid var(--color-border)' }}>
            <span style={{ fontFamily: 'var(--font-sans)', fontSize: 15, fontWeight: 500 }}>
              Access Permission Matrix (FR-02)
            </span>
          </div>
          <div style={{ overflowX: 'auto' }}>
            <table className="table">
              <thead>
                <tr>
                  <th>Functional Privilege Scope</th>
                  <th>Administrator</th>
                  <th>MIS Staff</th>
                  <th>Manager</th>
                </tr>
              </thead>
              <tbody>
                {[
                  ['View Dashboard & High-level KPIs', true, true, true],
                  ['Drill-down to Granular Lineage', true, true, true],
                  ['Search & Inspect Register Records', true, true, true],
                  ['Ingest CSV / Excel Raw Files', true, true, false],
                  ['Manually Mutate / Add Source Records', true, true, false],
                  ['Alter KPI Calculation Formulas', true, false, false],
                  ['Manage Accounts & Security Policies', true, false, false],
                  ['Generate & Export Certified Dossiers', true, true, true],
                  ['Access Audit Provenance Ledger', true, true, false],
                ].map(([perm, ...roles], i) => (
                  <tr key={i}>
                    <td style={{ fontWeight: 500 }}>{perm}</td>
                    {roles.map((has, j) => (
                      <td key={j}>
                        <span style={{ color: has ? '#16a34a' : '#ccc', fontFamily: 'var(--font-mono)', fontSize: 13 }}>
                          {has ? 'granted' : '—'}
                        </span>
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Users Table */}
        <div style={{ display: 'flex', gap: 10, marginBottom: 16, justifyContent: 'space-between', flexWrap: 'wrap' }}>
            <label className="sr-only" htmlFor="user-search">Search users by name or email</label>
            <input
            id="user-search"
            name="search"
            type="search"
            autoComplete="off"
            aria-label="Search users by name or email"
            className="input"
            style={{ width: 240, height: 38 }}
            placeholder="Search users…"
            value={search}
            onChange={e => updateSearch(e.target.value)}
          />
          <button className="btn btn-primary btn-sm" onClick={() => openUserForm()}>
            Create User
          </button>
        </div>

        <div className="card-surface" style={{ padding: 0, overflow: 'hidden' }}>
          <table className="table">
            <thead>
              <tr>
                <th>Identity Name</th>
                <th>Assigned Role</th>
                <th>Department Scope</th>
                <th>Account Status</th>
                <th>Recent Authentication</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map(u => (
                <tr key={u.id}>
                  <td>
                    <div>
                      <div style={{ fontWeight: 500 }}>{u.name}</div>
                      <div style={{ color: '#888', fontSize: 11 }}>{u.email}</div>
                    </div>
                  </td>
                  <td>
                    <span className="chip chip-neutral" style={{ fontSize: 11 }}>{u.role}</span>
                  </td>
                  <td>{u.dept}</td>
                  <td>
                    <span className={`chip ${u.status === 'active' ? 'chip-green' : 'chip-neutral'}`} style={{ fontSize: 10 }}>
                      {u.status}
                    </span>
                  </td>
                  <td style={{ color: '#666', fontSize: 12 }}>{u.lastLogin}</td>
                  <td>
                    <div style={{ display: 'flex', gap: 6 }}>
                      <button className="btn btn-secondary btn-xs" onClick={() => openUserForm(u)}>Edit</button>
                      <button className="btn btn-secondary btn-xs" disabled={u.status !== 'active'} onClick={() => {
                        if (window.confirm(`Revoke access for ${u.name}?`)) setUsers(current => current.map(user => user.id === u.id ? { ...user, status: 'inactive' } : user));
                      }}>Revoke</button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Add User Modal */}
        {showAdd && (
          <AccessibleModal title={editingUser ? 'Edit User Identity' : 'Create User Identity'} onClose={() => setShowAdd(false)}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 }}>
                <h3 style={{ fontFamily: 'var(--font-sans)', fontSize: 18, fontWeight: 500 }}>
                  {editingUser ? 'Edit User Identity' : 'Create User Identity'}
                </h3>
                <button type="button" aria-label="Close user dialog" onClick={() => setShowAdd(false)} style={{ fontSize: 18, color: '#888', cursor: 'pointer' }}>✕</button>
              </div>

              <form onSubmit={saveUser} style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
                {[
                  { label: 'Full User Name', key: 'name', type: 'text', autoComplete: 'name', placeholder: 'e.g. Meera Joshi' },
                  { label: 'Email Address', key: 'email', type: 'email', autoComplete: 'email', placeholder: 'name@example.com' },
                  ...(!editingUser ? [{ label: 'Temporary Password', key: 'password', type: 'password', autoComplete: 'new-password', placeholder: 'At least 8 characters' }] : []),
                ].map(f => (
                  <div key={f.label}>
                    <label htmlFor={`user-${f.key}`} style={{ fontFamily: 'var(--font-mono)', fontSize: 12, color: '#888', display: 'block', marginBottom: 6 }}>
                      {f.label}
                    </label>
                    <input id={`user-${f.key}`} name={f.key} type={f.type} autoComplete={f.autoComplete} className="input" placeholder={f.placeholder} value={userForm[f.key]} onChange={e => setUserForm(form => ({ ...form, [f.key]: e.target.value }))} required />
                  </div>
                ))}

                {[
                  { label: 'System Role', options: ['Administrator', 'MIS Staff', 'Manager'] },
                  { label: 'Department Assignment', options: ['HR', 'Sales', 'Finance', 'Operations', 'Logistics'] },
                ].map(f => (
                  <div key={f.label}>
                    <label htmlFor={`user-${f.label === 'System Role' ? 'role' : 'dept'}`} style={{ fontFamily: 'var(--font-mono)', fontSize: 12, color: '#888', display: 'block', marginBottom: 6 }}>
                      {f.label}
                    </label>
                    <select id={`user-${f.label === 'System Role' ? 'role' : 'dept'}`} name={f.label === 'System Role' ? 'role' : 'department'} className="select" style={{ width: '100%' }} value={userForm[f.label === 'System Role' ? 'role' : 'dept']} onChange={e => setUserForm(form => ({ ...form, [f.label === 'System Role' ? 'role' : 'dept']: e.target.value }))}>
                      {f.options.map(o => <option key={o} value={o}>{o}</option>)}
                    </select>
                  </div>
                ))}

                <div style={{ display: 'flex', gap: 10, marginTop: 12 }}>
                  <button type="button" className="btn btn-secondary btn-sm" style={{ flex: 1 }} onClick={() => setShowAdd(false)}>
                    Cancel
                  </button>
                  <button type="submit" className="btn btn-primary btn-sm" style={{ flex: 1 }}>
                    Save User
                  </button>
                </div>
              </form>
          </AccessibleModal>
        )}

      </div>
    </DashboardLayout>
  );
}

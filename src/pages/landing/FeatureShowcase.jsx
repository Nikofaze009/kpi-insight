import { useState } from 'react';
import { ArrowUpRight } from 'lucide-react';
import { Link } from 'react-router-dom';

const workspaces = [
  { name: 'Performance', type: 'KPI monitoring', path: '/dashboard', metric: '94.74%', label: 'Attendance rate', rows: [['Monthly target', '95.00%'], ['Records included', '90'], ['Quality score', '97.0%']] },
  { name: 'Validation', type: 'Data quality', path: '/dashboard/validation', metric: '97.2%', label: 'Records verified', rows: [['Required fields', 'Passed'], ['Duplicate check', 'Complete'], ['Range validation', 'Passed']] },
  { name: 'Register', type: 'Source records', path: '/dashboard/records', metric: '4,921', label: 'Source records', rows: [['Attendance', '2,481 rows'], ['Sales', '1,460 rows'], ['Operations', '980 rows']] },
  { name: 'Lineage', type: 'Audit and exclusions', path: '/dashboard/audit', metric: '90 / 95', label: 'Present / eligible', rows: [['Approved leave', '3 records'], ['Missing data', '1 record'], ['Duplicate', '1 record']] },
  { name: 'Reports', type: 'Management reporting', path: '/dashboard/reports', metric: 'Oct 2026', label: 'Reporting period', rows: [['Scope', 'All departments'], ['KPI definitions', 'Included'], ['Source lineage', 'Available']] },
];

export default function FeatureShowcase() {
  const [active, setActive] = useState(null);
  const workspace = active === null ? null : workspaces[active];
  return <section className="workspace-showcase" id="features" data-nav-theme="light">
    <div className="workspace-heading"><h2>One system.<br/>Every side of the story.</h2><p>Move through the workspaces. Each view brings a different part of your report into focus.</p></div>
    <div className="workspace-composition"><div className="workspace-index">{workspaces.map((item, index) => <button key={item.name} type="button" className={index === active ? 'workspace-choice workspace-choice-active' : 'workspace-choice'} onPointerEnter={() => setActive(index)} onFocus={() => setActive(index)} onClick={() => setActive(index)} aria-pressed={index === active}><span>{item.type}</span><strong>{item.name}</strong><ArrowUpRight aria-hidden="true" size={22}/></button>)}</div>
      <div className={`workspace-preview${workspace ? ' workspace-preview-active' : ''}`} aria-live="polite"><div className="workspace-preview-meta"><span>KPI-Insight</span><span>Illustrative demo</span></div>{workspace ? <div className="workspace-preview-content" key={workspace.name}><span>{workspace.label}</span><strong>{workspace.metric}</strong><div className="workspace-preview-rows">{workspace.rows.map(([label, value]) => <div key={label}><span>{label}</span><b>{value}</b></div>)}</div><Link to={workspace.path}>Open {workspace.name.toLowerCase()} <ArrowUpRight size={16}/></Link></div> : <div className="workspace-preview-prompt">Select a workspace to preview</div>}<span className="workspace-preview-watermark" aria-hidden="true">K</span></div>
    </div>
  </section>;
}

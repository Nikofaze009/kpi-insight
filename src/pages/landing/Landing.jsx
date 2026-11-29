import { useEffect, useRef, useState } from 'react';
import './Landing.css';
import { ArrowUpRight, ChevronDown, CircleHelp, Database, ScanSearch, ShieldCheck, LayoutDashboard, Clock3, Users, Settings, ChartNoAxesCombined, CircleCheck, Calculator, CircleX } from 'lucide-react';
import LandingNav from '../../components/LandingNav';
import { Link } from 'react-router-dom';
import BrandMark from '../../components/BrandMark';
import StoryExperience from './StoryExperience';
import HeroExperience from './HeroExperience';
import FeatureShowcase from './FeatureShowcase';
import MarkConstruction from './MarkConstruction';
import InsightSequence from './InsightSequence';
import './LandingSections.css';
import './ReferenceMotion.css';
import { kpiCards } from '../../data/mockData';

const steps = [
  ['01', 'Bring data in', 'Upload CSV or Excel files. Each row joins the central record register.'],
  ['02', 'Check every field', 'Required fields, formats, duplicates and ranges are checked before calculation.'],
  ['03', 'Apply the rules', 'Eligibility rules identify included records. Excluded records stay visible with a reason.'],
  ['04', 'Calculate with context', 'Numerator, denominator, period and formula are saved alongside each result.'],
  ['05', 'Trace the result', 'Open a KPI to see the records and decisions that shaped its final value.'],
];

const faqs = [
  ['Why does KPI transparency matter?', 'A percentage without context is hard to trust. KPI-Insight shows how each value was calculated, what records contributed and which were left out.'],
  ['What happens to excluded records?', 'They remain in the register with a clear exclusion reason. They do not silently disappear from the reporting process.'],
  ['What file formats can I import?', 'The upload screen accepts CSV and Excel files for a sample preview. It does not send or save the selected file.'],
  ['How is data quality measured?', 'The score reflects valid records against total records, including checks for missing fields, duplicates, format issues and invalid ranges.'],
  ['Who is KPI-Insight for?', 'It is designed for managers who review reports, MIS staff who maintain data, and administrators who manage KPIs and access.'],
];

function DashboardPreview() {
  return <div className="preview-shell">
    <div className="preview-bar"><div className="preview-brand"><BrandMark/>KPI-Insight</div><span className="preview-sample-badge">SAMPLE VALUES</span><span className="preview-period">REPORTING PERIOD <b>OCT 2026</b></span><span className="preview-user">AM</span></div>
    <div className="preview-body">
      <div className="preview-side" aria-label="Dashboard sections"><span className="preview-side-active"><LayoutDashboard size={15} aria-label="Overview" /></span><span><Database size={15} aria-label="Records" /></span><span><Clock3 size={15} aria-label="Activity" /></span><span><Users size={15} aria-label="Team" /></span><span><Settings size={15} aria-label="Settings" /></span></div>
      <div className="preview-main">
        <div className="preview-heading"><div><span className="preview-caption">MONDAY, OCTOBER 26</span><p className="preview-greeting">Good morning, Alex.</p><p>Here’s how your organization is doing.</p></div><span className="preview-sample-status">ILLUSTRATIVE PREVIEW</span></div>
        <div className="preview-kpis">{kpiCards.slice(0, 3).map(kpi => <div className="preview-kpi" key={kpi.id}><div className="preview-kpi-top"><span>{kpi.name}</span><span className="preview-kpi-icon"><ChartNoAxesCombined size={13} aria-hidden="true" /></span></div><strong>{kpi.value.toFixed(1)}<small>{kpi.unit}</small></strong><div className="preview-kpi-bottom"><span className="preview-positive"><ArrowUpRight size={12} /> {Math.abs(kpi.change)} this month</span><span>Target {kpi.target}{kpi.unit}</span></div><div className="preview-progress"><i style={{ width: `${Math.min(100, Math.max(22, kpi.value / kpi.target * 100))}%` }} /></div></div>)}</div>
        <div className="preview-lower"><div className="preview-chart"><div className="preview-panel-title">Performance overview <span>Last 6 months⌄</span></div><div className="chart-area"><div className="chart-grid"><i /><i /><i /><i /></div><svg viewBox="0 0 500 112" preserveAspectRatio="none" aria-label="KPI performance trend"><defs><linearGradient id="area" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stopColor="#d79a36" stopOpacity=".22"/><stop offset="1" stopColor="#d79a36" stopOpacity="0"/></linearGradient></defs><path d="M0,86 C45,74 58,83 95,61 S155,70 190,44 S250,62 288,33 S345,54 375,27 S445,36 500,8 L500,112 L0,112Z" fill="url(#area)"/><path d="M0,86 C45,74 58,83 95,61 S155,70 190,44 S250,62 288,33 S345,54 375,27 S445,36 500,8" fill="none" stroke="#c1842a" strokeWidth="2.5" vectorEffect="non-scaling-stroke"/></svg></div><div className="chart-months"><span>MAY</span><span>JUN</span><span>JUL</span><span>AUG</span><span>SEP</span><span>OCT</span></div></div><div className="preview-activity"><div className="preview-panel-title">Recent activity <span>VIEW ALL <ArrowUpRight size={10}/></span></div>{[['Import complete', 'Attendance · 10:42 AM'], ['KPI reviewed', 'Student retention · 9:18 AM'], ['Data validated', 'Finance · Yesterday']].map(([t, s]) => <div className="preview-activity-row" key={t}><span className="activity-icon"><CircleCheck size={13} aria-hidden="true" /></span><span><b>{t}</b><small>{s}</small></span></div>)}</div></div>
      </div>
    </div>
  </div>;
}

export default function Landing() {
  const [openFaq, setOpenFaq] = useState(0);
  const [tracePosition, setTracePosition] = useState(62);
  const traceSectionRef = useRef(null);
  const traceFrameRef = useRef(0);

  useEffect(() => {
    const blocks = document.querySelectorAll('.editorial-site [data-motion-reveal]');
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches || !('IntersectionObserver' in window)) {
      blocks.forEach(block => block.classList.add('motion-visible'));
      return undefined;
    }
    const observer = new IntersectionObserver(entries => entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('motion-visible');
        observer.unobserve(entry.target);
      }
    }), { threshold: 0.16, rootMargin: '0px 0px -6% 0px' });
    blocks.forEach(block => observer.observe(block));
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    const section = traceSectionRef.current;
    if (!section || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return undefined;
    const update = () => {
      cancelAnimationFrame(traceFrameRef.current);
      traceFrameRef.current = requestAnimationFrame(() => {
        const bounds = section.getBoundingClientRect();
        const distance = Math.max(1, bounds.height - window.innerHeight);
        const progress = Math.max(0, Math.min(1, (80 - bounds.top) / distance));
        setTracePosition(Math.round(progress * 100));
      });
    };
    update();
    window.addEventListener('scroll', update, { passive: true });
    window.addEventListener('resize', update);
    return () => { cancelAnimationFrame(traceFrameRef.current); window.removeEventListener('scroll', update); window.removeEventListener('resize', update); };
  }, []);
  return <main className="editorial-site">
    <a className="skip-link" href="#landing-content">Skip to main content</a>
    <LandingNav />
    <HeroExperience />
    <section className="product-stage" id="landing-content" tabIndex={-1} data-motion-reveal><div className="product-stage-heading"><h2>The report.<br/>And the reason.</h2><p>Start with the headline. Open any KPI to see the records, rules and quality checks behind it. This prototype uses sample values.</p></div><DashboardPreview /></section>
    <StoryExperience />
    <FeatureShowcase />
    <MarkConstruction />
    <section id="architecture" className="workflow-section" data-motion-reveal><div className="workflow-head"><div><h2>From raw data to<br/><em>trusted decisions.</em></h2></div><p>A clear five-step path keeps every calculation connected to the records and rules behind it.</p></div><div className="workflow-steps">{steps.map(([n, title, desc], i) => <article className="workflow-step" key={n}><div className="workflow-step-top"><span>{n}</span><span className="workflow-symbol">{[<Database key="database" size={17}/>, <ScanSearch key="scan" size={17}/>, <ShieldCheck key="shield" size={17}/>, <Calculator key="formula" size={17}/>, <ArrowUpRight key="arrow" size={17}/>][i]}</span></div><h3>{title}</h3><p>{desc}</p><div className="workflow-line"><i style={{ animationDelay: `${i * 180}ms` }}/></div></article>)}</div><div className="workflow-foot"><span><i/> DATA FLOW, FULLY VISIBLE</span><span>NO BLACK BOXES <ArrowUpRight size={11} aria-hidden="true" /></span></div></section>
    <section className="trace-stage" id="trace" ref={traceSectionRef} data-motion-reveal aria-labelledby="trace-stage-title">
      <div className="trace-stage-pin">
      <div className="trace-stage-copy"><span className="trace-stage-index">A KPI, OPENED UP</span><h2 id="trace-stage-title">Move from the source<br/>to the <em>number.</em></h2><p>Drag the divider to compare a row of source data with the result it supports. The same records, formula and checks stay connected.</p><Link to="/dashboard/drilldown" className="editorial-text-link">Explore a KPI <ArrowUpRight size={15}/></Link></div>
      <div className="trace-stage-demo" style={{ '--trace-position': `${tracePosition}%`, '--trace-progress': tracePosition / 100 }} onPointerMove={event => { if (event.pointerType !== 'mouse' || event.buttons) return; const bounds = event.currentTarget.getBoundingClientRect(); const progress = Math.max(0, Math.min(1, ((event.clientY - bounds.top) + .4369 * (event.clientX - bounds.left)) / (bounds.height + .4369 * bounds.width))); event.currentTarget.style.setProperty('--trace-progress', String(progress)); }}>
        <div className="trace-demo-blueprint"><span className="trace-demo-label">SOURCE RECORD</span><div className="trace-blueprint-row"><b>Attendance register</b><span>STUDENT · OCT 2026</span><strong>Present</strong></div><div className="trace-blueprint-row"><b>Eligibility check</b><span>REQUIRED FIELDS · COMPLETE</span><strong>Included</strong></div><div className="trace-formula-line"><span>90 present</span><i>÷</i><span>95 eligible</span><i>× 100</i></div></div>
        <div className="trace-demo-result"><span className="trace-demo-label">VERIFIED RESULT</span><strong>94.74<small>%</small></strong><div className="trace-result-rule"><span>monthly target</span><b>95.00%</b></div><div className="trace-result-stamp"><ShieldCheck size={14}/> formula and records linked</div></div>
        <div className="trace-divider" aria-hidden="true"><span>↔</span></div>
        <label className="trace-range-label" htmlFor="trace-range">Move, scroll or drag to compare</label><input id="trace-range" className="trace-range" type="range" min="0" max="100" value={tracePosition} onChange={event => setTracePosition(Number(event.target.value))} aria-label="Compare KPI source data and verified result" />
      </div>
      </div>
    </section>
    <section id="kpimodel" className="transparency-section" data-motion-reveal><div className="transparency-copy"><h2>Trust the result.<br/><em>Check the details.</em></h2><p>Every KPI brings its own context. Follow a result from the final value to the people, records and decisions that shaped it.</p><Link className="editorial-button editorial-button-light" to="/dashboard/drilldown">Try a KPI drill-down <ArrowUpRight size={16}/></Link></div><div className="transparency-card"><div className="transparency-card-head"><span>SAMPLE RESULT · ILLUSTRATIVE</span><span className="transparency-period">OCT 2026&nbsp; <ArrowUpRight size={11} aria-hidden="true" /></span></div><div className="transparency-kpi"><span>Attendance rate</span><strong>94.74<small>%</small></strong><div><span>MONTHLY TARGET</span><b>95.00%</b><span className="variance">−0.26%</span></div></div><div className="formula"><span>THE FORMULA</span><code>Present <i>÷</i> Eligible <i>×</i> 100</code><div className="formula-numbers"><b>90</b><span>present</span><i>/</i><b>95</b><span>eligible</span></div></div><div className="record-summary"><div><span><CircleCheck size={14}/></span><b>90 included records</b><small>Counted in the result</small></div><div><span><CircleX size={14}/></span><b>5 excluded records</b><small>Each reason documented</small></div></div><div className="exclusion-tags"><span>APPROVED LEAVE <b>3</b></span><span>MISSING DATA <b>1</b></span><span>DUPLICATE <b>1</b></span></div></div></section>
    <section id="faq" className="faq-section" data-motion-reveal><div className="faq-intro"><h2>Before you<br/><em>dive in.</em></h2><p>A little more about the thinking behind KPI-Insight.</p><span className="faq-decoration"><CircleHelp size={28}/></span></div><div className="faq-list">{faqs.map(([q, a], i) => <article className={`faq-item ${openFaq === i ? 'faq-open' : ''}`} key={q}><button onClick={() => setOpenFaq(openFaq === i ? null : i)} aria-expanded={openFaq === i}><b>{q}</b><ChevronDown size={17}/></button><div className="faq-answer"><p>{a}</p></div></article>)}</div></section>
    <InsightSequence /><section className="closing-section" data-motion-reveal><div><h2>See the whole<br/><em>picture.</em></h2><p>Open the dashboard, choose a KPI and follow the evidence behind it.</p><div className="hero-actions"><Link className="editorial-button editorial-button-accent" to="/dashboard">Open the dashboard <ArrowUpRight size={16}/></Link><Link className="editorial-text-link editorial-text-link-light" to="/login">Sign in <ArrowUpRight size={15}/></Link></div></div><div className="closing-proof-grid"><div><b>Source records</b><small>Keep original data in view.</small></div><div><b>Clear validation</b><small>Surface issues before reporting.</small></div><div><b>Traceable results</b><small>Follow each KPI to its evidence.</small></div></div></section>
    <footer className="editorial-footer"><a href="#top" className="footer-brand"><BrandMark/>KPI-Insight</a><span>Clear numbers. Better decisions.</span><div><a href="#features">FEATURES</a><a href="#architecture">WORKFLOW</a><a href="#live-review">LIVE REVIEW</a><Link to="/dashboard">DASHBOARD ↗</Link></div></footer>
  </main>;
}







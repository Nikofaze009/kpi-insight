import { useEffect, useRef, useState } from 'react';
import { dataQualityStats, kpiCards } from '../../data/mockData';
const panels = [
  { label: 'The source', title: 'Know where it started.', copy: 'The original records remain attached to the KPI. Open the register to see exactly what contributed to the calculation.' },
  { label: 'The rules', title: 'See what changed.', copy: 'Validation and eligibility checks identify what counts. Exclusions keep their reason, so decisions remain visible.' },
  { label: 'The result', title: 'Read the whole story.', copy: 'The number, target, formula and reporting period stay together. Every report gives you a route back to its evidence.' },
];
function MetricCounter({ value, suffix = '', label }) {
  const number = useRef(null);
  const frame = useRef(0);
  const formatted = new Intl.NumberFormat('en', { maximumFractionDigits: 1 }).format(value);
  useEffect(() => {
    const element = number.current;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return undefined;
    const observer = new IntersectionObserver(entries => {
      if (!entries.some(entry => entry.isIntersecting)) return;
      observer.disconnect();
      const start = performance.now();
      const tick = time => {
        const progress = Math.min(1, (time - start) / 1100);
        const amount = value * (1 - (1 - progress) ** 3);
        element.textContent = progress === 1 ? formatted : new Intl.NumberFormat('en', { maximumFractionDigits: Number.isInteger(value) ? 0 : 1 }).format(amount);
        if (progress < 1) frame.current = requestAnimationFrame(tick);
      };
      frame.current = requestAnimationFrame(tick);
    }, { threshold: .6 });
    observer.observe(element);
    return () => { observer.disconnect(); cancelAnimationFrame(frame.current); };
  }, [value, formatted]);
  return <div className="sequence-stat"><strong><span className="sr-only">{formatted}{suffix}</span><span ref={number} aria-hidden="true">{formatted}</span><span aria-hidden="true">{suffix}</span></strong><span>{label}</span></div>;
}
export default function InsightSequence() {
  const [active, setActive] = useState(0);
  const [paused, setPaused] = useState(() => window.matchMedia('(prefers-reduced-motion: reduce)').matches);
  const [visible, setVisible] = useState(false);
  const [tabVisible, setTabVisible] = useState(() => !document.hidden);
  const root = useRef(null);
  useEffect(() => {
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');
    const onPreference = () => { if (reduced.matches) setPaused(true); };
    const onVisibility = () => setTabVisible(!document.hidden);
    reduced.addEventListener('change', onPreference);
    document.addEventListener('visibilitychange', onVisibility);
    return () => { reduced.removeEventListener('change', onPreference); document.removeEventListener('visibilitychange', onVisibility); };
  }, []);
  useEffect(() => {
    const observer = new IntersectionObserver(entries => setVisible(entries[0].isIntersecting), { threshold: .35 });
    observer.observe(root.current);
    return () => observer.disconnect();
  }, []);
  useEffect(() => {
    if (paused || !visible || !tabVisible) return undefined;
    const timer = window.setTimeout(() => setActive(index => (index + 1) % panels.length), 6000);
    return () => window.clearTimeout(timer);
  }, [active, paused, visible, tabVisible]);
  return <section className="insight-sequence" data-nav-theme="light" ref={root} onFocusCapture={() => setPaused(true)} aria-label="Explore the reporting workflow"><div className="sequence-content" key={active}><h2>{panels[active].title}</h2><p>{panels[active].copy}</p></div><div className="sequence-controls">{panels.map((panel, index) => <button key={panel.label} type="button" aria-pressed={active === index} onClick={() => { setActive(index); setPaused(true); }}><span className="sequence-timer" key={`${active}-${index}`}>{active === index && <i style={{ animationPlayState: paused || !visible ? 'paused' : 'running' }}/>}</span>{panel.label}</button>)}<button type="button" className="sequence-pause" onClick={() => setPaused(value => !value)}>{paused ? 'Play sequence' : 'Pause sequence'}</button></div><div className="sequence-stat-grid"><MetricCounter value={kpiCards.length} label="Monitored KPIs"/><MetricCounter value={dataQualityStats.totalRecords} label="Source records"/><MetricCounter value={dataQualityStats.overallScore} suffix="%" label="Data quality score"/></div><p className="sequence-sample-note">Illustrative sample values · No live business account connected</p></section>;
}


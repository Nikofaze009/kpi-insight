import { useEffect, useRef, useState } from 'react';
import { ArrowDown, ArrowUpRight, MousePointer2, Radio } from 'lucide-react';
import { kpiCards } from '../../data/mockData';

const chapters = [
  { label: 'SOURCE', title: 'Start with the raw signal.', copy: 'Every report begins with real records. Bring them into one place and keep the source in view.', value: '2,481', unit: 'SAMPLE SOURCE RECORDS', angle: 0 },
  { label: 'VALIDATION', title: 'Give every record a check.', copy: 'Required fields, duplicates and ranges are checked before they influence a KPI.', value: '97.2%', unit: 'SAMPLE RECORDS VERIFIED', angle: 90 },
  { label: 'CALCULATION', title: 'Show how the result is made.', copy: 'The formula, numerator, denominator and exclusions stay attached to every calculation.', value: '90 / 95', unit: 'SAMPLE INCLUDED IN RESULT', angle: 180 },
  { label: 'INSIGHT', title: 'Land on a number you can trust.', copy: 'Move from a clear headline to its evidence, then make the next decision with confidence.', value: '94.74%', unit: 'SAMPLE ATTENDANCE RATE', angle: 270 },
];

export default function StoryExperience() {
  const [stage, setStage] = useState(0);
  const [activeKpi, setActiveKpi] = useState(kpiCards[0]?.id);
  const [peers, setPeers] = useState({});
  const storyRef = useRef(null);
  const channelRef = useRef(null);
  const clientId = useRef(null);
  const kpis = kpiCards.slice(0, 4);

  useEffect(() => {
    const root = storyRef.current;
    if (!root || !('IntersectionObserver' in window)) return;
    const sections = [...root.querySelectorAll('[data-story-stage]')];
    const observer = new IntersectionObserver(entries => entries.forEach(entry => {
      if (entry.isIntersecting) setStage(Number(entry.target.dataset.storyStage));
    }), { threshold: 0.5 });
    sections.forEach(section => observer.observe(section));
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    if (!('BroadcastChannel' in window)) return undefined;
    clientId.current ||= `review-${crypto.randomUUID()}`;
    const channel = new BroadcastChannel('kpi-insight-review-room');
    channelRef.current = channel;
    const announce = () => channel.postMessage({ type: 'presence', id: clientId.current, time: Date.now() });
    channel.onmessage = event => {
      const message = event.data;
      if (!message || message.id === clientId.current) return;
      if (message.type === 'leave') {
        setPeers(current => { const next = { ...current }; delete next[message.id]; return next; });
        return;
      }
      if (message.type === 'presence' || message.type === 'selection') {
        setPeers(current => ({ ...current, [message.id]: Date.now() }));
        if (message.type === 'selection' && message.kpi) setActiveKpi(message.kpi);
      }
    };
    announce();
    const timer = window.setInterval(() => {
      announce();
      setPeers(current => Object.fromEntries(Object.entries(current).filter(([, seenAt]) => Date.now() - seenAt < 5000)));
    }, 1800);
    const leave = () => channel.postMessage({ type: 'leave', id: clientId.current });
    window.addEventListener('pagehide', leave);
    return () => { window.clearInterval(timer); window.removeEventListener('pagehide', leave); leave(); channel.close(); };
  }, []);

  const chooseKpi = id => {
    setActiveKpi(id);
    channelRef.current?.postMessage({ type: 'selection', id: clientId.current, kpi: id });
  };

  const selectedKpi = kpis.find(kpi => kpi.id === activeKpi) || kpis[0];

  return <>
    <section className="story-experience" id="story" ref={storyRef} data-motion-reveal>
      <div className="story-heading"><div><h2>Follow the evidence.<br/><em>Feel the difference.</em></h2></div><span className="story-scroll-hint">SCROLL TO EXPLORE <ArrowDown size={13}/></span></div>
      <div className="story-layout">
        <div className="story-chapters">{chapters.map((chapter, index) => <article className={`story-chapter ${stage === index ? 'story-chapter-active' : ''}`} data-story-stage={index} key={chapter.label}><span className="story-chapter-label">{chapter.label}</span><h3>{chapter.title}</h3><p>{chapter.copy}</p><span className="story-chapter-progress"><i style={{ transform: `scaleX(${stage === index ? 1 : 0})` }}/></span></article>)}</div>
        <div className="story-visual-sticky"><div className="story-visual">
          <div className="story-visual-top"><strong>KPI evidence path</strong><span>Illustrative sample</span></div>
          <div className="story-metric-grid">
            <div className="story-data-node"><span>SOURCE RECORDS</span><b>2,481</b></div>
            <div className="story-data-node"><span>VALIDATION RATE</span><b>97.2%</b></div>
            <div className="story-data-node"><span>EXCLUSIONS</span><b>05</b></div>
          </div>
          <div className="story-core"><span>{chapters[stage].label}</span><strong key={stage}>{chapters[stage].value}</strong><small>{chapters[stage].unit}</small></div>
          <div className="story-visual-caption">Each value remains connected to its source and checks.</div>
        </div></div>
      </div>
    </section>
    <section className="collab-section" id="live-review" data-motion-reveal><div className="collab-copy"><h2>See the same signal.<br/><em>Move together.</em></h2><p>Choose a KPI in another open tab to sync this local review board. Values are examples, not shared business data.</p><div className="collab-status"><Radio size={14}/><span><b>{Object.keys(peers).length + 1} {Object.keys(peers).length ? 'sessions connected' : 'session active'}</b><small>Syncs between open tabs in this browser</small></span><i/></div><div className="collab-instructions"><MousePointer2 size={14}/> Open this page in another tab to try live sync.</div></div>
      <div className="collab-board-wrap"><div className="collab-board"><div className="collab-board-top"><span>LOCAL KPI REVIEW</span><div className="collab-avatars"><span className="collab-avatar collab-avatar-you">YOU</span>{Object.keys(peers).map((peer, index) => <span key={peer} className={`collab-avatar collab-avatar-${index % 3}`}>R{index + 1}</span>)}<span className="collab-online"><i/> LIVE</span></div></div><div className="collab-board-title"><span>SELECT A PERFORMANCE INDICATOR</span><small>Selections sync between open tabs</small></div><div className="collab-kpi-list">{kpis.map(kpi => <button className={`collab-kpi ${activeKpi === kpi.id ? 'collab-kpi-active' : ''}`} key={kpi.id} onClick={() => chooseKpi(kpi.id)}><span className="collab-kpi-radio">{activeKpi === kpi.id && <i/>}</span><span className="collab-kpi-name"><b>{kpi.name}</b><small>{kpi.department}</small></span><strong>{kpi.value.toFixed(1)}<small>{kpi.unit}</small></strong><ArrowUpRight size={14}/></button>)}</div><div className="collab-selected"><div><span>SELECTED INDICATOR</span><b>{selectedKpi?.name || 'KPI'}</b></div><div><span>DATA QUALITY</span><b>{selectedKpi?.dataQuality ?? '—'}%</b></div><div><span>RECORDS IN SCOPE</span><b>{selectedKpi?.numerator ?? '—'}</b></div></div></div><div className="collab-board-foot"><span>LOCAL TAB SYNC</span><span>LOCAL PREVIEW · NO ACCOUNT REQUIRED</span></div></div>
    </section>
  </>;
}

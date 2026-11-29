import { useEffect, useRef } from 'react';

export default function MarkConstruction() {
  const root = useRef(null);
  const frame = useRef(0);
  useEffect(() => {
    const section = root.current;
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');
    const update = () => {
      cancelAnimationFrame(frame.current);
      frame.current = requestAnimationFrame(() => {
        const progress = reduced.matches ? 1 : Math.max(0, Math.min(1, -section.getBoundingClientRect().top / Math.max(1, section.offsetHeight - window.innerHeight)));
        section.style.setProperty('--mark-dash', String(1600 * (1 - Math.min(1, progress * 1.6))));
        section.style.setProperty('--mark-fill', String(Math.max(0, (progress - .6) / .4)));
        section.style.setProperty('--guide-opacity', String(1 - progress * .8));
      });
    };
    update();
    window.addEventListener('scroll', update, { passive: true });
    reduced.addEventListener('change', update);
    return () => { cancelAnimationFrame(frame.current); window.removeEventListener('scroll', update); reduced.removeEventListener('change', update); };
  }, []);
  return <section className="mark-construction" data-nav-theme="light" ref={root} aria-labelledby="construction-title"><div className="construction-pin"><div className="construction-copy"><h2 id="construction-title">A line.<br/>A rule. A result.</h2><p>Records become evidence when each step stays visible. The same principle shapes our mark: one clear structure, drawn before it becomes solid.</p></div><svg className="construction-drawing" viewBox="0 0 600 500" aria-hidden="true"><g className="construction-guides"><path d="M0 250h600M300 0v500M50 450L550 50M0 80l600 340"/><circle cx="300" cy="250" r="185"/><circle cx="300" cy="250" r="100"/><rect x="145" y="55" width="310" height="390"/></g><path className="construction-outline" d="M180 85h62v130L365 85h80L292 250l153 165h-80L242 285v130h-62z"/><path className="construction-solid" d="M180 85h62v130L365 85h80L292 250l153 165h-80L242 285v130h-62z"/><circle className="construction-pivot" cx="300" cy="250" r="4"/></svg><div className="construction-bottom"><span>The mark, constructed</span><span>Outline → Solid</span></div></div></section>;
}


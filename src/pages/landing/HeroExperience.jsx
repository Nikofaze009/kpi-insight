import { useEffect, useRef } from 'react';
import { Link } from 'react-router-dom';
import { ArrowUpRight } from 'lucide-react';
import './HeroExperience.css';
import { K_MARK_PATH } from '../../components/KMarkShape';

export default function HeroExperience() {
  const root = useRef(null);
  const angle = useRef(null);
  const frame = useRef(0);
  const caption = useRef(null);
  const previousStage = useRef(-1);
  const hoverFrame = useRef(0);
  useEffect(() => {
    const element = root.current;
    const scene = element?.querySelector('.kinetic-mark-scene');
    if (!scene) return undefined;
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');
    const motion = { visible: false, last: 0, x: 0, y: 0, targetX: 0, targetY: 0 };
    const reset = () => {
      ['--hero-tilt-x', '--hero-tilt-y', '--hero-shift-x', '--hero-shift-y'].forEach(name => element.style.setProperty(name, '0'));
    };
    const tick = time => {
      hoverFrame.current = 0;
      if (!motion.visible || document.hidden || reduced.matches) return;
      if (document.querySelector('.route-loader')) { reset(); hoverFrame.current = requestAnimationFrame(tick); return; }
      const delta = motion.last ? Math.min(64, time - motion.last) : 16;
      motion.last = time;
      const ease = 1 - Math.exp(-delta / 110);
      motion.x += (motion.targetX - motion.x) * ease;
      motion.y += (motion.targetY - motion.y) * ease;
      const drift = time / 1000;
      element.style.setProperty('--hero-tilt-x', String(Math.sin(drift * .65) * 2 - motion.y * 9));
      element.style.setProperty('--hero-tilt-y', String(Math.sin(drift * .43) * 4 + motion.x * 14));
      element.style.setProperty('--hero-shift-x', String(motion.x * 10));
      element.style.setProperty('--hero-shift-y', String(Math.sin(drift * .8) * 3 + motion.y * 7));
      hoverFrame.current = requestAnimationFrame(tick);
    };
    const resume = () => {
      if (!reduced.matches && motion.visible && !document.hidden && !hoverFrame.current) {
        motion.last = 0;
        hoverFrame.current = requestAnimationFrame(tick);
      }
    };
    const onPreference = () => {
      cancelAnimationFrame(hoverFrame.current);
      hoverFrame.current = 0;
      if (reduced.matches) reset(); else resume();
    };
    const move = event => {
      if (event.pointerType === 'touch' || reduced.matches) return;
      const bounds = scene.getBoundingClientRect();
      motion.targetX = Math.max(-1, Math.min(1, (event.clientX - bounds.left) / bounds.width * 2 - 1));
      motion.targetY = Math.max(-1, Math.min(1, (event.clientY - bounds.top) / bounds.height * 2 - 1));
      scene.dataset.hovered = 'true';
    };
    const leave = () => { motion.targetX = 0; motion.targetY = 0; scene.dataset.hovered = 'false'; };
    const visibility = () => { if (document.hidden) { cancelAnimationFrame(hoverFrame.current); hoverFrame.current = 0; } else resume(); };
    const observer = new IntersectionObserver(entries => {
      motion.visible = entries[0].isIntersecting;
      if (motion.visible) resume(); else { cancelAnimationFrame(hoverFrame.current); hoverFrame.current = 0; }
    });
    observer.observe(scene);
    scene.addEventListener('pointermove', move);
    scene.addEventListener('pointerleave', leave);
    reduced.addEventListener('change', onPreference);
    document.addEventListener('visibilitychange', visibility);
    return () => {
      observer.disconnect();
      cancelAnimationFrame(hoverFrame.current);
      scene.removeEventListener('pointermove', move);
      scene.removeEventListener('pointerleave', leave);
      reduced.removeEventListener('change', onPreference);
      document.removeEventListener('visibilitychange', visibility);
    };
  }, []);
  useEffect(() => {
    const element = root.current;
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');
    if (!element || reduced.matches) return undefined;
    const update = () => {
      if (reduced.matches) return;
      cancelAnimationFrame(frame.current);
      frame.current = requestAnimationFrame(() => {
        const progress = Math.max(0, Math.min(1, -element.getBoundingClientRect().top / (element.offsetHeight - window.innerHeight)));
        element.style.setProperty('--turn', `${progress * 158}deg`);
        element.style.setProperty('--wire-opacity', String(.4 + Math.sin(progress * Math.PI) * .6));
        element.style.setProperty('--mark-scale', String(1 + Math.sin(progress * Math.PI) * .8 + progress ** 7 * 2.4));
        element.style.setProperty('--intro-opacity', String(Math.max(0, 1 - progress * 7)));
        element.style.setProperty('--solid-opacity', String(progress > .22 && progress < .58 ? .18 + Math.abs(progress - .4) * 3 : 1));
        const stage = Math.min(3, Math.floor(progress * 4));
        if (caption.current && previousStage.current !== stage) {
          previousStage.current = stage;
          caption.current.textContent = ['Every report starts with a record.', 'Check the source before it becomes a result.', 'Keep the rule attached to the number.', 'A clear result. All the evidence behind it.'][stage];
          if (progress > .1) caption.current.animate([{ opacity: 0, transform: 'translateY(18px)' }, { opacity: 1, transform: 'translateY(0)' }], { duration: 500, easing: 'cubic-bezier(.2,.75,.25,1)' });
        }
        if (angle.current) angle.current.textContent = `${String(Math.round(progress * 158)).padStart(3, '0')}°`;
      });
    };
    window.addEventListener('scroll', update, { passive: true });
    update();
    return () => { cancelAnimationFrame(frame.current); window.removeEventListener('scroll', update); };
  }, []);
  return <section className="kinetic-hero" ref={root} id="top">
    <div className="kinetic-hero-pin">
      <div className="kinetic-meta"><span>Transparent performance reporting</span><span>KPI-Insight · Interactive demo</span></div>
      <h1 className="kinetic-statement kinetic-statement-first">Follow the data.</h1>
      <p className="kinetic-statement kinetic-statement-second">Trust the result.</p>
      <p className="kinetic-stage-caption" ref={caption}>Every report starts with a record.</p>
      <div className="kinetic-mark-scene" aria-hidden="true"><div className="kinetic-mark-interaction"><div className="kinetic-mark-solid">{Array.from({ length: 12 }, (_, index) => <svg key={index} viewBox="0 0 300 380" style={{ '--depth': `${index * -3}px` }}><path d={K_MARK_PATH}/></svg>)}</div><div className="kinetic-mark-wire"><svg viewBox="0 0 300 380"><path d={K_MARK_PATH}/></svg></div></div></div>
      <div className="kinetic-bottom"><div><p>One number. Every record behind it.<br/>See the rules, checks and decisions<br/>that turn data into a report.</p><small>Sample data · Fully traceable KPI workflow</small></div><div className="kinetic-angle"><strong ref={angle}>000°</strong><span>Scroll to follow the evidence</span></div><Link className="kinetic-action" to="/dashboard">Open dashboard <ArrowUpRight size={16}/></Link></div>
    </div>
  </section>;
}


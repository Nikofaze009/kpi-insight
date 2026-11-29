import { useEffect, useId, useRef, useState } from 'react';
import { useLocation } from 'react-router-dom';
import { K_MARK_PATH } from './KMarkShape';
import './RouteLoader.css';

export default function RouteLoader() {
  const { pathname } = useLocation();
  const [visible, setVisible] = useState(pathname === '/');
  const root = useRef(null);
  const mark = useRef(null);
  const clip = useId().replace(/:/g, '');

  useEffect(() => {
    if (pathname !== '/' || !visible) return undefined;
    const lifecycle = { cancelled: false, retry: null, finish: null };
    const animations = [];
    const media = window.matchMedia('(prefers-reduced-motion: reduce)');
    const previousOverflow = document.documentElement.style.overflow;
    document.documentElement.style.overflow = 'hidden';
    document.documentElement.dataset.kHandoff = 'loading';
    const complete = () => {
      if (lifecycle.cancelled) return;
      document.documentElement.dataset.kHandoff = 'complete';
      document.documentElement.style.overflow = previousOverflow;
      setVisible(false);
    };
    const handoff = (attempt = 0) => {
      if (lifecycle.cancelled) return;
      const target = document.querySelector('.kinetic-mark-scene');
      // Wait for the lazy landing route instead of handing off to an empty screen.
      if (!target && attempt < 50) { lifecycle.retry = setTimeout(() => handoff(attempt + 1), 100); return; }
      if (!target || media.matches) { complete(); return; }
      const from = mark.current.getBoundingClientRect();
      const to = target.getBoundingClientRect();
      const options = { duration: 800, easing: 'cubic-bezier(.65,0,.2,1)', fill: 'forwards' };
      root.current.dataset.leaving = 'true';
      animations.push(mark.current.animate([
        { transform: 'translate(0,0) scale(1,1)' },
        { transform: `translate(${to.left - from.left}px,${to.top - from.top}px) scale(${to.width / from.width},${to.height / from.height})` },
      ], options));
      const destination = getComputedStyle(target.querySelector('.kinetic-mark-solid')).transform;
      animations.push(mark.current.querySelector('.route-loader-solid').animate([
        { transform: 'rotateX(0deg) rotateY(0deg) rotateZ(0deg)' },
        { transform: destination },
      ], options));
      lifecycle.finish = setTimeout(complete, 800);
    };
    const timer = setTimeout(handoff, 3200);
    const preference = () => { if (media.matches) { animations.forEach(animation => animation.cancel()); complete(); } };
    media.addEventListener('change', preference);
    return () => {
      lifecycle.cancelled = true;
      clearTimeout(timer); clearTimeout(lifecycle.retry); clearTimeout(lifecycle.finish);
      animations.forEach(animation => animation.cancel());
      media.removeEventListener('change', preference);
      document.documentElement.style.overflow = previousOverflow;
      if (document.documentElement.dataset.kHandoff === 'loading') delete document.documentElement.dataset.kHandoff;
    };
  }, [pathname, visible]);

  if (!visible || pathname !== '/') return null;
  return <div ref={root} className="route-loader" role="status" aria-label="Loading Kpi - insight">
    <div className="route-loader-backdrop" />
    <div ref={mark} className="route-loader-mark" aria-hidden="true">
      <div className="route-loader-solid">
        {Array.from({ length: 12 }, (_, index) => <svg key={index} viewBox="0 0 300 380" style={{ '--depth': `${index * -3}px` }}>
          {index === 0 ? <>
            <defs><clipPath id={`k-fill-${clip}`}><rect className="route-loader-fill" x="0" y="0" width="310" height="380" /></clipPath></defs>
            <path className="route-loader-outline" d={K_MARK_PATH} />
            <path d={K_MARK_PATH} clipPath={`url(#k-fill-${clip})`} />
          </> : <path d={K_MARK_PATH} />}
        </svg>)}
      </div>
    </div>
    <div className="route-loader-caption"><span>Kpi - insight</span><small>Bringing your data into focus</small></div>
  </div>;
}

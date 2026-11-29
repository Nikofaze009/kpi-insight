import { useEffect, useRef, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import BrandMark from './BrandMark';
import './SiteMotion.css';
import SiteCursor from './SiteCursor';

export default function SiteMotion({ children }) {
  const location = useLocation();
  const navigate = useNavigate();
  const [phase, setPhase] = useState('idle');
  const [destination, setDestination] = useState('KPI-Insight');
  const transitioning = useRef(false);
  const timers = useRef([]);

  useEffect(() => {
    const onClick = event => {
      const anchor = event.target.closest?.('a[href]');
      if (!anchor || event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || anchor.target || anchor.hasAttribute('download')) return;
      const url = new URL(anchor.href, window.location.href);
      if (url.origin !== window.location.origin || url.pathname === location.pathname || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
      event.preventDefault();
      event.stopPropagation();
      if (transitioning.current) return;
      transitioning.current = true;
      setDestination(anchor.textContent.trim() || 'KPI-Insight');
      setPhase('cover');
      timers.current.push(window.setTimeout(() => {
        navigate(`${url.pathname}${url.search}${url.hash}`);
        window.scrollTo({ top: 0, behavior: 'instant' });
        timers.current.push(window.setTimeout(() => setPhase('reveal'), 180));
        timers.current.push(window.setTimeout(() => { setPhase('idle'); transitioning.current = false; }, 850));
      }, 420));
    };
    document.addEventListener('click', onClick, true);
    return () => document.removeEventListener('click', onClick, true);
  }, [location.pathname, navigate]);

  useEffect(() => () => timers.current.forEach(window.clearTimeout), []);

  useEffect(() => {
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');
    if (reduced.matches) return undefined;
    const seen = new WeakSet();
    const animations = new Set();
    const observer = new IntersectionObserver(entries => entries.forEach(entry => {
      if (!entry.isIntersecting) return;
      const element = entry.target;
      observer.unobserve(element);
      const siblings = [...(element.parentElement?.children || [])];
      const index = Math.max(0, siblings.indexOf(element));
      const isType = element.matches('h1,h2,h3,.dashboard-metric');
      const animation = element.animate([
        { opacity: .08, transform: 'translateY(22px)', filter: 'blur(3px)', clipPath: isType ? 'polygon(0 0,0 0,-44% 100%,0 100%)' : 'inset(0)' },
        { opacity: 1, transform: 'translateY(0)', filter: 'blur(0)', clipPath: isType ? 'polygon(0 0,144% 0,100% 100%,0 100%)' : 'inset(0)' },
      ], { duration: 650, delay: Math.min(index * 45, 180), easing: 'cubic-bezier(.2,.75,.25,1)' });
      animations.add(animation);
      animation.onfinish = () => animations.delete(animation);
      element.dataset.motionRevealed = 'true';
    }), { threshold: .1, rootMargin: '0px 0px -24px 0px' });
    const register = () => { if (reduced.matches) return; document.querySelectorAll('main h1, main h2, main h3, .workspace-choice, .workflow-step, .faq-item, .collab-board, .product-stage .preview-shell, .dashboard-metric, .kpi-card-link, .page-content > .card-surface, .page-content > .card, .table tbody tr:nth-child(-n+12), .login-content').forEach(element => {
      if (seen.has(element) || element.closest('.kinetic-hero')) return;
      seen.add(element);
      observer.observe(element);
    }); };
    const mutation = new MutationObserver(register);
    mutation.observe(document.getElementById('root'), { childList: true, subtree: true });
    const cancel = () => { if (reduced.matches) { observer.disconnect(); animations.forEach(animation => animation.cancel()); } };
    reduced.addEventListener('change', cancel);
    register();
    return () => { observer.disconnect(); mutation.disconnect(); animations.forEach(animation => animation.cancel()); reduced.removeEventListener('change', cancel); };
  }, [location.pathname]);

  return <>{children}<div className={`site-route-curtain site-route-${phase}`} aria-hidden="true"><BrandMark className="site-curtain-mark"/><span>{destination}</span></div><SiteCursor/></>;
}

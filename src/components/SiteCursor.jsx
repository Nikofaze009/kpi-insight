import { useEffect, useRef } from 'react';
import { useLocation } from 'react-router-dom';
import './SiteCursor.css';

export default function SiteCursor() {
  const cursor = useRef(null);
  const label = useRef(null);
  const frame = useRef(0);
  const { pathname } = useLocation();

  useEffect(() => {
    const element = cursor.current;
    const enabled = window.matchMedia('(hover: hover) and (pointer: fine) and (forced-colors: none)');
    const position = { x: 0, y: 0 };
    const hide = () => {
      element.dataset.visible = 'false';
      element.dataset.pressed = 'false';
      document.documentElement.classList.remove('site-cursor-enabled');
      cancelAnimationFrame(frame.current);
      frame.current = 0;
    };
    const setMode = target => {
      const native = target.closest('textarea,select,iframe,[contenteditable="true"],input:not([type="range"]):not([type="checkbox"]):not([type="radio"]):not([type="button"]):not([type="submit"]),[data-native-cursor],[disabled],[aria-disabled="true"]');
      if (native) { element.dataset.mode = 'native'; element.dataset.visible = 'false'; return; }
      const custom = target.closest('[data-cursor]');
      const scrub = target.closest('.trace-stage-demo,input[type="range"]');
      const view = target.closest('.kinetic-mark-scene,.workspace-choice,.kpi-card-link');
      const link = target.closest('a[href],button,summary,[role="button"],[role="link"],input[type="checkbox"],input[type="radio"],input[type="submit"]');
      const mode = custom?.dataset.cursor || (scrub ? 'scrub' : view ? 'view' : link ? 'link' : 'default');
      element.dataset.mode = mode;
      label.current.textContent = custom?.dataset.cursorLabel || (mode === 'scrub' ? 'Drag' : mode === 'read' ? 'Read' : '');
      element.dataset.visible = 'true';
    };
    const move = event => {
      if (!enabled.matches || event.pointerType === 'touch') { hide(); return; }
      const target = event.target instanceof Element ? event.target : null;
      if (!target) return;
      position.x = event.clientX;
      position.y = event.clientY;
      setMode(target);
      document.documentElement.classList.add('site-cursor-enabled');
      if (frame.current) return;
      frame.current = requestAnimationFrame(() => {
        element.style.transform = `translate3d(${position.x}px,${position.y}px,0)`;
        frame.current = 0;
      });
    };
    const leave = event => { if (!event.relatedTarget) hide(); };
    const down = () => { element.dataset.pressed = 'true'; };
    const up = () => { element.dataset.pressed = 'false'; };
    const keyboard = event => { if (event.key === 'Tab') hide(); };
    const visibility = () => { if (document.hidden) hide(); };
    document.addEventListener('pointermove', move, { passive: true });
    document.addEventListener('pointerout', leave);
    document.addEventListener('pointerdown', down, { passive: true });
    document.addEventListener('pointerup', up, { passive: true });
    document.addEventListener('keydown', keyboard);
    document.addEventListener('visibilitychange', visibility);
    window.addEventListener('blur', hide);
    enabled.addEventListener('change', hide);
    return () => {
      hide();
      document.removeEventListener('pointermove', move);
      document.removeEventListener('pointerout', leave);
      document.removeEventListener('pointerdown', down);
      document.removeEventListener('pointerup', up);
      document.removeEventListener('keydown', keyboard);
      document.removeEventListener('visibilitychange', visibility);
      window.removeEventListener('blur', hide);
      enabled.removeEventListener('change', hide);
    };
  }, [pathname]);

  return <div ref={cursor} className="site-cursor" data-visible="false" data-mode="default" aria-hidden="true"><span className="site-cursor-dot"/><span ref={label} className="site-cursor-label"/></div>;
}

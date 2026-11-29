import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowUpRight, Menu, X } from 'lucide-react';
import BrandMark from './BrandMark';

export default function LandingNav() {
  const [menuOpen, setMenuOpen] = useState(false);
  const [light, setLight] = useState(false);
  const frame = useRef(0);
  useEffect(() => {
    const update = () => {
      cancelAnimationFrame(frame.current);
      frame.current = requestAnimationFrame(() => setLight([...document.querySelectorAll('[data-nav-theme="light"]')].some(section => {
        const bounds = section.getBoundingClientRect();
        return bounds.top <= 80 && bounds.bottom > 80;
      })));
    };
    update();
    window.addEventListener('scroll', update, { passive: true });
    return () => { cancelAnimationFrame(frame.current); window.removeEventListener('scroll', update); };
  }, []);
  const links = [['Features', '#features'], ['Story', '#story'], ['Workflow', '#architecture'], ['Trace a KPI', '#trace'], ['FAQ', '#faq']];
  return <header className={`editorial-nav${light ? ' nav-over-light' : ''}`} onKeyDown={event => { if (event.key === 'Escape') setMenuOpen(false); }}><div className="nav-inner"><Link to="/" className="nav-logo" translate="no"><BrandMark/><span>KPI-Insight</span></Link><nav id="landing-navigation" className={menuOpen ? 'nav-links nav-links-open' : 'nav-links'} aria-label="Main navigation">{links.map(([label, href]) => <a key={label} href={href} onClick={() => setMenuOpen(false)}>{label}</a>)}</nav><div className="nav-actions"><Link to="/login" className="nav-signin">Sign in</Link><Link to="/dashboard" className="nav-dashboard">Open dashboard <ArrowUpRight size={14}/></Link></div><button type="button" className="nav-menu-toggle" aria-label={menuOpen ? 'Close menu' : 'Open menu'} aria-expanded={menuOpen} aria-controls="landing-navigation" onClick={() => setMenuOpen(open => !open)}>{menuOpen ? <X aria-hidden="true"/> : <Menu aria-hidden="true"/>}</button></div></header>;
}


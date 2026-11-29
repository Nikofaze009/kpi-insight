// DashboardLayout.jsx
import { useEffect, useState } from 'react';
import Sidebar from './Sidebar';
import { DashboardNavContext } from './DashboardNavContext';

export default function DashboardLayout({ children }) {
  const [navOpen, setNavOpen] = useState(false);
  const [isCompact, setIsCompact] = useState(false);

  useEffect(() => {
    const media = window.matchMedia('(max-width: 1024px)');
    const update = () => setIsCompact(media.matches);
    update();
    media.addEventListener('change', update);
    return () => media.removeEventListener('change', update);
  }, []);

  return (
    <DashboardNavContext.Provider value={{ navOpen, setNavOpen }}>
      <div className={`layout dashboard-app${navOpen ? ' dashboard-nav-open' : ''}`}>
        <button
          className="dashboard-nav-scrim"
          type="button"
          aria-label="Close navigation"
          tabIndex={navOpen ? 0 : -1}
          onClick={() => setNavOpen(false)}
        />
        <Sidebar open={navOpen} compact={isCompact} onNavigate={() => setNavOpen(false)} />
        <main className="main-content" id="main-content" tabIndex={-1}>
          <a className="skip-link" href="#main-content">Skip to main content</a>
          {children}
        </main>
      </div>
    </DashboardNavContext.Provider>
  );
}


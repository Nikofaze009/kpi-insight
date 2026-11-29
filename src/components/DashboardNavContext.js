import { createContext } from 'react';

export const DashboardNavContext = createContext({ navOpen: false, setNavOpen: () => {} });

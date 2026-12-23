'use client';

import { DashboardPage } from '@/constants/dashboardNavs';
import {
  createContext,
  Dispatch,
  ReactNode,
  SetStateAction,
  useContext,
  useState,
} from 'react';

const DashboardContext = createContext<{
  allowedPages: DashboardPage[];
  setAllowedPages: Dispatch<SetStateAction<DashboardPage[]>>;
}>({
  allowedPages: [],
  setAllowedPages: () => {},
});

export function DashboardProvider({ children }: { children: ReactNode }) {
  const [allowedPages, setAllowedPages] = useState<DashboardPage[]>([]);

  return (
    <DashboardContext.Provider value={{ allowedPages, setAllowedPages }}>
      {children}
    </DashboardContext.Provider>
  );
}

export const useDashboard = () => useContext(DashboardContext);

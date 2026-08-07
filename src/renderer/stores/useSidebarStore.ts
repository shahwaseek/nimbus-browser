import { create } from 'zustand';

export type SidebarMode = 'explore' | 'assist' | 'execute';
export type SidebarTab = 'ai' | 'timeline' | 'permissions';

interface SidebarState {
  isOpen: boolean;
  width: number;
  mode: SidebarMode;
  activeTab: SidebarTab;
  monthlySpend: number;
  monthlyCap: number;
  toggleOpen: () => void;
  setMode: (mode: SidebarMode) => void;
  setActiveTab: (tab: SidebarTab) => void;
  setMonthlySpend: (spend: number) => void;
}

export const useSidebarStore = create<SidebarState>((set) => ({
  isOpen: true,
  width: 380,
  mode: 'execute',
  activeTab: 'ai',
  monthlySpend: 1.45,
  monthlyCap: 30.0,
  toggleOpen: () => set((state) => ({ isOpen: !state.isOpen })),
  setMode: (mode) => set({ mode }),
  setActiveTab: (tab) => set({ activeTab: tab }),
  setMonthlySpend: (spend) => set({ monthlySpend: spend })
}));

import { create } from 'zustand';
import { TabInfo } from '../../shared/types';

interface TabState {
  tabs: TabInfo[];
  activeTab: TabInfo | null;
  setTabs: (tabs: TabInfo[]) => void;
  updateTabUrl: (id: string, url: string) => void;
}

export const useTabStore = create<TabState>((set) => ({
  tabs: [],
  activeTab: null,
  setTabs: (tabs) => {
    const active = tabs.find((t) => t.isActive) || tabs[0] || null;
    set({ tabs, activeTab: active });
  },
  updateTabUrl: (id, url) => {
    set((state) => {
      const updated = state.tabs.map((t) => (t.id === id ? { ...t, url } : t));
      const active = updated.find((t) => t.isActive) || null;
      return { tabs: updated, activeTab: active };
    });
  }
}));

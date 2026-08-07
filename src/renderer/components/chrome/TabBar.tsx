import React from 'react';
import { useTabStore } from '../../stores/useTabStore';
import { Plus, X, Globe, Lock } from 'lucide-react';

export const TabBar: React.FC = () => {
  const { tabs, activeTab } = useTabStore();

  const handleCreate = () => {
    (window as any).nimbus?.createTab();
  };

  const handleActivate = (id: string) => {
    (window as any).nimbus?.activateTab(id);
  };

  const handleClose = (e: React.MouseEvent, id: string) => {
    e.stopPropagation();
    (window as any).nimbus?.closeTab(id);
  };

  return (
    <div className="flex items-center h-10 bg-slate-900/90 border-b border-slate-800 px-2 space-x-1 select-none overflow-x-auto">
      <div className="flex items-center space-x-1.5 px-2 text-indigo-400 font-bold text-xs tracking-wider uppercase border-r border-slate-800 pr-3 mr-1">
        <span className="bg-indigo-600/30 p-1 rounded text-indigo-400">⚡</span>
        <span>Nimbus</span>
      </div>

      <div className="flex items-center space-x-1 flex-1 overflow-x-auto">
        {tabs.map((tab) => {
          const isActive = tab.isActive;
          return (
            <div
              key={tab.id}
              onClick={() => handleActivate(tab.id)}
              className={`group relative flex items-center h-8 max-w-[220px] min-w-[140px] px-3 rounded-t-md text-xs font-medium cursor-pointer transition-all duration-150 border-t border-x ${
                isActive
                  ? 'bg-slate-950 text-slate-100 border-slate-700/60 shadow-sm'
                  : 'bg-slate-900/40 text-slate-400 hover:text-slate-200 border-transparent hover:bg-slate-800/40'
              }`}
            >
              <div className="mr-2 flex items-center text-slate-400">
                {tab.faviconUrl ? (
                  <img src={tab.faviconUrl} alt="" className="w-3.5 h-3.5 rounded-sm" />
                ) : (
                  <Globe className="w-3.5 h-3.5" />
                )}
              </div>
              <span className="truncate flex-1">{tab.title || 'New Tab'}</span>
              <button
                onClick={(e) => handleClose(e, tab.id)}
                className={`ml-1.5 p-0.5 rounded hover:bg-slate-700/60 text-slate-400 hover:text-slate-100 opacity-0 group-hover:opacity-100 transition-opacity ${
                  isActive ? 'opacity-70' : ''
                }`}
              >
                <X className="w-3 h-3" />
              </button>
            </div>
          );
        })}

        <button
          onClick={handleCreate}
          className="p-1.5 rounded-md text-slate-400 hover:text-slate-100 hover:bg-slate-800/60 transition-colors"
          title="New Tab"
        >
          <Plus className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
};

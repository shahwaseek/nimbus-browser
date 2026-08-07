import React, { useState, useEffect } from 'react';
import { useTabStore } from '../../stores/useTabStore';
import { useSidebarStore } from '../../stores/useSidebarStore';
import {
  ArrowLeft,
  ArrowRight,
  RotateCw,
  Lock,
  Search,
  PanelRight,
  Compass,
  Sparkles,
  Zap
} from 'lucide-react';

export const AddressBar: React.FC = () => {
  const { activeTab } = useTabStore();
  const { isOpen, toggleOpen, mode, setMode } = useSidebarStore();
  const [inputUrl, setInputUrl] = useState('');

  useEffect(() => {
    if (activeTab) {
      setInputUrl(activeTab.url);
    }
  }, [activeTab?.url]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (activeTab && inputUrl.trim()) {
      (window as any).nimbus?.navigate(activeTab.id, inputUrl.trim());
    }
  };

  const handleBack = () => {
    if (activeTab) (window as any).nimbus?.goBack(activeTab.id);
  };

  const handleForward = () => {
    if (activeTab) (window as any).nimbus?.goForward(activeTab.id);
  };

  const handleReload = () => {
    if (activeTab) (window as any).nimbus?.reload(activeTab.id);
  };

  return (
    <div className="flex items-center h-11 bg-slate-950 border-b border-slate-800/80 px-3 space-x-2 select-none shadow-md">
      {/* Navigation Controls */}
      <div className="flex items-center space-x-1">
        <button
          onClick={handleBack}
          className="p-1.5 rounded-md text-slate-400 hover:text-slate-100 hover:bg-slate-800/60 focus-visible:ring-2 focus-visible:ring-indigo-500/60 focus-visible:outline-none transition-colors"
          title="Back"
          aria-label="Back"
        >
          <ArrowLeft className="w-4 h-4" />
        </button>
        <button
          onClick={handleForward}
          className="p-1.5 rounded-md text-slate-400 hover:text-slate-100 hover:bg-slate-800/60 focus-visible:ring-2 focus-visible:ring-indigo-500/60 focus-visible:outline-none transition-colors"
          title="Forward"
          aria-label="Forward"
        >
          <ArrowRight className="w-4 h-4" />
        </button>
        <button
          onClick={handleReload}
          className="p-1.5 rounded-md text-slate-400 hover:text-slate-100 hover:bg-slate-800/60 focus-visible:ring-2 focus-visible:ring-indigo-500/60 focus-visible:outline-none transition-colors"
          title="Reload"
          aria-label="Reload"
        >
          <RotateCw className="w-4 h-4" />
        </button>
      </div>

      {/* URL Input Bar */}
      <form onSubmit={handleSubmit} className="flex-1 max-w-3xl">
        <div className="relative flex items-center h-8 bg-slate-900/90 border border-slate-800 rounded-lg px-3 focus-within:border-indigo-500/60 focus-within:ring-1 focus-within:ring-indigo-500/40 transition-all">
          <Lock className="w-3.5 h-3.5 text-emerald-400 mr-2 flex-shrink-0" />
          <input
            type="text"
            value={inputUrl}
            onChange={(e) => setInputUrl(e.target.value)}
            placeholder="Search Google or enter a web address"
            className="w-full bg-transparent text-xs text-slate-200 placeholder-slate-500 focus:outline-none"
            aria-label="Search or enter web address"
          />
          <Search className="w-3.5 h-3.5 text-slate-500 ml-2 flex-shrink-0" />
        </div>
      </form>

      {/* Mode Switcher */}
      <div className="flex items-center bg-slate-900 border border-slate-800 rounded-lg p-0.5 space-x-0.5">
        <button
          onClick={() => setMode('explore')}
          className={`flex items-center space-x-1 px-2.5 py-1 rounded-md text-xs font-medium transition-colors focus-visible:ring-2 focus-visible:ring-indigo-500/60 focus-visible:outline-none ${
            mode === 'explore'
              ? 'bg-slate-800 text-slate-100 shadow-sm'
              : 'text-slate-400 hover:text-slate-200'
          }`}
          title="Explore Mode (Classic Browsing)"
          aria-label="Explore Mode (Classic Browsing)"
        >
          <Compass className="w-3 h-3 text-cyan-400" />
          <span>Explore</span>
        </button>

        <button
          onClick={() => setMode('assist')}
          className={`flex items-center space-x-1 px-2.5 py-1 rounded-md text-xs font-medium transition-colors focus-visible:ring-2 focus-visible:ring-indigo-500/60 focus-visible:outline-none ${
            mode === 'assist'
              ? 'bg-indigo-950 text-indigo-200 border border-indigo-500/30 shadow-sm'
              : 'text-slate-400 hover:text-slate-200'
          }`}
          title="Assist Mode (Inline Assistant)"
          aria-label="Assist Mode (Inline Assistant)"
        >
          <Sparkles className="w-3 h-3 text-indigo-400" />
          <span>Assist</span>
        </button>

        <button
          onClick={() => setMode('execute')}
          className={`flex items-center space-x-1 px-2.5 py-1 rounded-md text-xs font-medium transition-colors focus-visible:ring-2 focus-visible:ring-indigo-500/60 focus-visible:outline-none ${
            mode === 'execute'
              ? 'bg-indigo-600 text-white shadow-sm font-semibold'
              : 'text-slate-400 hover:text-slate-200'
          }`}
          title="Execute Mode (Multi-step Agent Tasks)"
          aria-label="Execute Mode (Multi-step Agent Tasks)"
        >
          <Zap className="w-3 h-3 text-amber-300" />
          <span>Execute</span>
        </button>
      </div>

      {/* Sidebar Toggle */}
      <button
        onClick={toggleOpen}
        className={`p-1.5 rounded-md transition-colors focus-visible:ring-2 focus-visible:ring-indigo-500/60 focus-visible:outline-none ${
          isOpen
            ? 'bg-indigo-600/20 text-indigo-300 border border-indigo-500/30'
            : 'text-slate-400 hover:text-slate-100 hover:bg-slate-800/60'
        }`}
        title="Toggle AI Sidebar"
        aria-label="Toggle AI Sidebar"
      >
        <PanelRight className="w-4 h-4" />
      </button>
    </div>
  );
};

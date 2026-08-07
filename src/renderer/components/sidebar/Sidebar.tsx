import React, { useState } from 'react';
import { useSidebarStore } from '../../stores/useSidebarStore';
import { TimelineView } from '../timeline/TimelineView';
import { PermissionDashboard } from '../permissions/PermissionDashboard';
import {
  Zap,
  Sparkles,
  Compass,
  Shield,
  DollarSign,
  Play,
  CheckCircle2,
  Clock,
  AlertCircle,
  RotateCcw,
  BookOpen,
  FileText
} from 'lucide-react';

export const Sidebar: React.FC = () => {
  const { isOpen, mode, activeTab, setActiveTab, monthlySpend, monthlyCap } = useSidebarStore();
  const [goalText, setGoalText] = useState('');
  const [isPlanning, setIsPlanning] = useState(false);
  const [activePlan, setActivePlan] = useState<any>(null);

  if (!isOpen) return null;

  const handleStartTask = (e: React.FormEvent) => {
    e.preventDefault();
    if (!goalText.trim()) return;

    setIsPlanning(true);

    // Mock plan generation preview for Phase 1 demo
    setTimeout(() => {
      setIsPlanning(false);
      setActivePlan({
        id: 'task-101',
        goal: goalText,
        steps: [
          { id: 'step-1', agent: 'research', desc: `Search open web for "${goalText}"`, status: 'completed', tier: 'read_only' },
          { id: 'step-2', agent: 'summarizer', desc: 'Synthesize findings across top 3 sources', status: 'running', tier: 'read_only' },
          { id: 'step-3', agent: 'form_fill', desc: 'Fill summary report details into task workspace', status: 'pending', tier: 'reversible_write' },
          { id: 'step-4', agent: 'form_fill', desc: 'Submit final findings', status: 'awaiting_approval', tier: 'irreversible' },
        ]
      });
    }, 1200);
  };

  return (
    <div className="w-[380px] h-[calc(100vh-84px)] bg-slate-950 border-l border-slate-800 flex flex-col flex-shrink-0 select-none">
      {/* Sidebar Sub-Nav */}
      <div className="flex items-center justify-between border-b border-slate-800 px-3 py-2 bg-slate-900/60">
        <div className="flex items-center space-x-1 bg-slate-950 border border-slate-800 p-0.5 rounded-lg">
          <button
            onClick={() => setActiveTab('ai')}
            className={`px-3 py-1 rounded-md text-xs font-semibold transition-all ${
              activeTab === 'ai'
                ? 'bg-indigo-600 text-white shadow-sm'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            AI Workspace
          </button>
          <button
            onClick={() => setActiveTab('timeline')}
            className={`px-3 py-1 rounded-md text-xs font-semibold transition-all ${
              activeTab === 'timeline'
                ? 'bg-indigo-600 text-white shadow-sm'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            Timeline
          </button>
          <button
            onClick={() => setActiveTab('permissions')}
            className={`px-3 py-1 rounded-md text-xs font-semibold transition-all ${
              activeTab === 'permissions'
                ? 'bg-indigo-600 text-white shadow-sm'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            Permissions
          </button>
        </div>

        {/* Cost Meter */}
        <div
          className="flex items-center space-x-1 bg-slate-900 border border-slate-800 px-2 py-1 rounded-md text-[11px] font-mono text-slate-300"
          title="Monthly LLM Cost Meter"
        >
          <DollarSign className="w-3 h-3 text-emerald-400" />
          <span>${monthlySpend.toFixed(2)}</span>
          <span className="text-slate-500">/${monthlyCap}</span>
        </div>
      </div>

      {/* Main Content Area based on activeTab */}
      {activeTab === 'timeline' && <TimelineView />}
      {activeTab === 'permissions' && <PermissionDashboard />}

      {activeTab === 'ai' && (
        <div className="flex-1 flex flex-col p-4 space-y-4 overflow-y-auto">
          {/* Mode Header Banner */}
          <div className="p-3 rounded-lg bg-indigo-950/40 border border-indigo-500/20 flex items-center space-x-3">
            {mode === 'execute' && <Zap className="w-5 h-5 text-amber-300 flex-shrink-0" />}
            {mode === 'assist' && <Sparkles className="w-5 h-5 text-indigo-400 flex-shrink-0" />}
            {mode === 'explore' && <Compass className="w-5 h-5 text-cyan-400 flex-shrink-0" />}

            <div>
              <h4 className="text-xs font-bold text-slate-100 capitalize">{mode} Mode Active</h4>
              <p className="text-[11px] text-slate-400">
                {mode === 'execute' && 'Multi-step autonomous agent execution with plan visibility.'}
                {mode === 'assist' && 'Page summarization, Q&A, and quick inline suggestions.'}
                {mode === 'explore' && 'Classic browser mode with zero AI background actions.'}
              </p>
            </div>
          </div>

          {/* Goal Input Form */}
          {mode !== 'explore' && (
            <form onSubmit={handleStartTask} className="space-y-2">
              <label className="text-xs font-medium text-slate-300">
                {mode === 'execute' ? 'What outcome do you want to achieve?' : 'Ask anything about this page:'}
              </label>
              <div className="relative">
                <textarea
                  value={goalText}
                  onChange={(e) => setGoalText(e.target.value)}
                  placeholder={
                    mode === 'execute'
                      ? 'e.g. "Find me 3 laptop deals under $1000 and summarize specifications"'
                      : 'e.g. "Summarize the key points of this article"'
                  }
                  rows={3}
                  className="w-full bg-slate-900 border border-slate-800 rounded-lg p-3 text-xs text-slate-100 placeholder-slate-500 focus:outline-none focus:border-indigo-500/60 resize-none"
                />
                <button
                  type="submit"
                  disabled={isPlanning || !goalText.trim()}
                  className="absolute bottom-2.5 right-2.5 px-3 py-1.5 rounded-md bg-indigo-600 hover:bg-indigo-500 disabled:opacity-50 text-white text-xs font-semibold flex items-center space-x-1 transition-all"
                >
                  {isPlanning ? (
                    <span>Planning...</span>
                  ) : (
                    <>
                      <Play className="w-3 h-3 fill-current" />
                      <span>{mode === 'execute' ? 'Plan Goal' : 'Ask'}</span>
                    </>
                  )}
                </button>
              </div>
            </form>
          )}

          {/* Quick Actions for Assist Mode */}
          {mode === 'assist' && (
            <div className="space-y-1.5 pt-2">
              <span className="text-[11px] font-medium text-slate-400">Quick Page Actions:</span>
              <div className="grid grid-cols-2 gap-2">
                <button className="flex items-center space-x-2 p-2 rounded-lg bg-slate-900 border border-slate-800 hover:border-indigo-500/40 text-xs text-slate-300 transition-colors">
                  <FileText className="w-3.5 h-3.5 text-indigo-400" />
                  <span>Summarize Page</span>
                </button>
                <button className="flex items-center space-x-2 p-2 rounded-lg bg-slate-900 border border-slate-800 hover:border-indigo-500/40 text-xs text-slate-300 transition-colors">
                  <BookOpen className="w-3.5 h-3.5 text-cyan-400" />
                  <span>Extract Facts</span>
                </button>
              </div>
            </div>
          )}

          {/* Active Plan Display for Execute Mode */}
          {mode === 'execute' && activePlan && (
            <div className="space-y-3 pt-2">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-slate-200">Execution Plan</span>
                <span className="text-[10px] font-mono text-indigo-400 bg-indigo-950/60 px-2 py-0.5 rounded border border-indigo-800/40">
                  {activePlan.id}
                </span>
              </div>

              <div className="space-y-2">
                {activePlan.steps.map((step: any, idx: number) => (
                  <div
                    key={step.id}
                    className={`p-3 rounded-lg border text-xs space-y-1 ${
                      step.status === 'running'
                        ? 'bg-indigo-950/40 border-indigo-500/50'
                        : step.status === 'awaiting_approval'
                        ? 'bg-amber-950/40 border-amber-500/50'
                        : 'bg-slate-900/60 border-slate-800'
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <span className="font-semibold text-slate-300 flex items-center space-x-1.5">
                        <span className="text-slate-500 font-mono">#{idx + 1}</span>
                        <span className="capitalize text-indigo-300">{step.agent}</span>
                      </span>

                      <span
                        className={`text-[10px] px-1.5 py-0.5 rounded font-mono uppercase ${
                          step.tier === 'irreversible'
                            ? 'bg-amber-950 text-amber-300 border border-amber-800/40'
                            : 'bg-slate-800 text-slate-400'
                        }`}
                      >
                        {step.tier}
                      </span>
                    </div>

                    <p className="text-slate-200">{step.desc}</p>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
};

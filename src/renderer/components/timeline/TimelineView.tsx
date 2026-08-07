import React, { useEffect, useState } from 'react';
import { TimelineEvent } from '../../../shared/types';
import { Shield, ShieldAlert, Bot, User, CheckCircle2, XCircle, Clock, ExternalLink } from 'lucide-react';

export const TimelineView: React.FC = () => {
  const [events, setEvents] = useState<TimelineEvent[]>([]);

  useEffect(() => {
    // Load initial events
    if ((window as any).nimbus?.getTimeline) {
      (window as any).nimbus.getTimeline().then(setEvents);
    }

    // Subscribe to live events
    if ((window as any).nimbus?.onTimelineEvent) {
      const unsubscribe = (window as any).nimbus.onTimelineEvent((newEvent: TimelineEvent) => {
        setEvents((prev) => [newEvent, ...prev]);
      });
      return unsubscribe;
    }
  }, []);

  const getActorBadge = (actor: string) => {
    if (actor === 'agent') {
      return <span className="flex items-center space-x-1 text-xs text-indigo-400 bg-indigo-950/60 px-2 py-0.5 rounded border border-indigo-800/40"><Bot className="w-3 h-3" /> <span>Agent</span></span>;
    }
    if (actor === 'user') {
      return <span className="flex items-center space-x-1 text-xs text-emerald-400 bg-emerald-950/60 px-2 py-0.5 rounded border border-emerald-800/40"><User className="w-3 h-3" /> <span>User</span></span>;
    }
    return <span className="text-xs text-slate-400 bg-slate-800 px-2 py-0.5 rounded">System</span>;
  };

  const getEventIcon = (type: string) => {
    if (type.includes('approval')) return <ShieldAlert className="w-4 h-4 text-amber-400 flex-shrink-0" />;
    if (type.includes('granted')) return <CheckCircle2 className="w-4 h-4 text-emerald-400 flex-shrink-0" />;
    if (type.includes('denied') || type.includes('failed')) return <XCircle className="w-4 h-4 text-rose-400 flex-shrink-0" />;
    return <Clock className="w-4 h-4 text-indigo-400 flex-shrink-0" />;
  };

  return (
    <div className="flex flex-col h-full bg-slate-950/80 p-4 space-y-3 overflow-y-auto">
      <div className="flex items-center justify-between border-b border-slate-800 pb-2">
        <h3 className="text-sm font-semibold text-slate-200 flex items-center space-x-2">
          <Shield className="w-4 h-4 text-indigo-400" />
          <span>Execution Timeline Audit Log</span>
        </h3>
        <span className="text-xs text-slate-500">{events.length} events logged</span>
      </div>

      {events.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-12 text-slate-500 space-y-2">
          <Clock className="w-8 h-8 opacity-40" />
          <p className="text-xs">No execution timeline events logged yet.</p>
        </div>
      ) : (
        <div className="space-y-2">
          {events.map((evt) => (
            <div
              key={evt.id}
              className={`p-3 rounded-lg border text-xs space-y-1.5 transition-all ${
                evt.eventType.includes('approval') || evt.eventType.includes('blocked')
                  ? 'bg-amber-950/20 border-amber-500/30'
                  : evt.eventType.includes('granted')
                  ? 'bg-emerald-950/20 border-emerald-500/30'
                  : 'bg-slate-900/60 border-slate-800'
              }`}
            >
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-2">
                  {getEventIcon(evt.eventType)}
                  {getActorBadge(evt.actor)}
                  <span className="text-[10px] font-mono text-slate-400">
                    {new Date(evt.timestamp).toLocaleTimeString()}
                  </span>
                </div>
                <span className="text-[10px] font-mono text-slate-500 uppercase">{evt.eventType}</span>
              </div>

              <p className="text-slate-200 font-medium leading-relaxed">{evt.description}</p>

              {evt.metadataJson && (
                <div className="bg-slate-950/80 p-2 rounded border border-slate-800 text-[11px] text-slate-400 font-mono overflow-x-auto">
                  <pre>{JSON.stringify(evt.metadataJson, null, 2)}</pre>
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

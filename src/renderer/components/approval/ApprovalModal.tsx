import React from 'react';
import { ApprovalRequestPayload } from '../../../shared/types';
import { ShieldAlert, AlertTriangle, CheckCircle, XCircle, Globe, Bot } from 'lucide-react';

interface ApprovalModalProps {
  request: ApprovalRequestPayload | null;
  onDecision: (decision: 'approved' | 'denied') => void;
}

export const ApprovalModal: React.FC<ApprovalModalProps> = ({ request, onDecision }) => {
  if (!request) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/80 backdrop-blur-md p-4 animate-in fade-in duration-200">
      <div className="w-full max-w-lg bg-slate-900 border border-amber-500/40 rounded-xl shadow-2xl overflow-hidden space-y-4 p-6">
        {/* Header */}
        <div className="flex items-center space-x-3 border-b border-slate-800 pb-4">
          <div className="p-2 bg-amber-500/20 text-amber-400 rounded-lg border border-amber-500/30">
            <ShieldAlert className="w-6 h-6" />
          </div>
          <div>
            <h3 className="text-base font-bold text-slate-100">Human Approval Required</h3>
            <p className="text-xs text-amber-400 font-medium">Irreversible action requested by AI Agent</p>
          </div>
        </div>

        {/* Action Details */}
        <div className="space-y-3 bg-slate-950/90 p-4 rounded-lg border border-slate-800 text-xs">
          <div>
            <span className="text-slate-400 font-medium block mb-1">Action Summary:</span>
            <p className="text-slate-100 font-semibold text-sm leading-relaxed">{request.actionSummary}</p>
          </div>

          <div className="grid grid-cols-2 gap-2 pt-2 border-t border-slate-800/80">
            <div className="flex items-center space-x-1.5 text-slate-300">
              <Bot className="w-3.5 h-3.5 text-indigo-400" />
              <span className="capitalize">{request.agentType} Agent</span>
            </div>
            <div className="flex items-center space-x-1.5 text-slate-300 truncate">
              <Globe className="w-3.5 h-3.5 text-emerald-400 flex-shrink-0" />
              <span className="truncate">{request.siteOrigin}</span>
            </div>
          </div>

          {request.dataPayload && (
            <div className="pt-2 border-t border-slate-800">
              <span className="text-slate-400 font-medium block mb-1">Data to be submitted:</span>
              <pre className="bg-slate-900 p-2 rounded text-[11px] text-slate-300 overflow-x-auto max-h-32">
                {JSON.stringify(request.dataPayload, null, 2)}
              </pre>
            </div>
          )}
        </div>

        {/* Warning Banner */}
        <div className="flex items-start space-x-2 bg-amber-950/30 border border-amber-500/20 p-3 rounded-md text-[11px] text-amber-200/90">
          <AlertTriangle className="w-4 h-4 text-amber-400 flex-shrink-0 mt-0.5" />
          <p>
            This action is permanent and cannot be automatically undone. Review all parameters carefully before proceeding.
          </p>
        </div>

        {/* Action Buttons */}
        <div className="flex items-center justify-end space-x-3 pt-2">
          <button
            onClick={() => onDecision('denied')}
            className="flex items-center space-x-1.5 px-4 py-2 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-semibold transition-colors"
          >
            <XCircle className="w-4 h-4 text-rose-400" />
            <span>Deny & Cancel</span>
          </button>

          <button
            onClick={() => onDecision('approved')}
            className="flex items-center space-x-1.5 px-5 py-2 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-semibold shadow-lg shadow-indigo-600/30 transition-colors"
          >
            <CheckCircle className="w-4 h-4 text-emerald-300" />
            <span>Approve Action</span>
          </button>
        </div>
      </div>
    </div>
  );
};

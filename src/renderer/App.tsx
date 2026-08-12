import React, { useEffect, useState } from 'react';
import { TabBar } from './components/chrome/TabBar';
import { AddressBar } from './components/chrome/AddressBar';
import { Sidebar } from './components/sidebar/Sidebar';
import { ApprovalModal } from './components/approval/ApprovalModal';
import { useTabStore } from './stores/useTabStore';
import { ApprovalRequestPayload, TabInfo } from '../shared/types';

export const App: React.FC = () => {
  const { setTabs } = useTabStore();
  const [approvalReq, setApprovalReq] = useState<ApprovalRequestPayload | null>(null);

  useEffect(() => {
    // Listen to tab updates from Electron main process
    if ((window as any).nimbus?.onTabsUpdated) {
      const unsubscribe = (window as any).nimbus.onTabsUpdated((tabs: TabInfo[]) => {
        setTabs(tabs);
      });
      return unsubscribe;
    }
  }, []);

  useEffect(() => {
    // Listen for human approval requests
    if ((window as any).nimbus?.onApprovalRequested) {
      const unsubscribe = (window as any).nimbus.onApprovalRequested((req: ApprovalRequestPayload) => {
        setApprovalReq(req);
      });
      return unsubscribe;
    }
  }, []);

  const handleDecision = async (decision: 'approved' | 'denied') => {
    if (approvalReq && (window as any).nimbus?.submitApprovalDecision) {
      await (window as any).nimbus.submitApprovalDecision(approvalReq.planStepId, decision);
      setApprovalReq(null);
    }
  };

  return (
    <div className="flex flex-col h-screen w-screen overflow-hidden bg-slate-950 text-slate-100">
      {/* Top Browser Chrome */}
      <div className="flex flex-col z-30">
        <TabBar />
        <AddressBar />
      </div>

      {/* Main Workspace Body */}
      <div className="flex flex-1 relative overflow-hidden">
        {/* BrowserView Web Content placeholder area - actual web view rendered natively by Electron TabManager */}
        <div className="flex-1 bg-slate-900/40 relative">
          <div className="absolute inset-0 flex flex-col items-center justify-center text-slate-600 pointer-events-none">
            <div className="w-12 h-12 rounded-full border border-slate-800 flex items-center justify-center mb-2 bg-slate-950/60">
              <span className="text-xl">⚡</span>
            </div>
            <p className="text-xs font-mono">Chromium Web Content Render Area</p>
          </div>
        </div>

        {/* AI Sidebar */}
        <Sidebar />
      </div>

      {/* Approval Modal Gating Dialog */}
      <ApprovalModal request={approvalReq} onDecision={handleDecision} />
    </div>
  );
};

export default App;

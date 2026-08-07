import { contextBridge, ipcRenderer } from 'electron';
import { TabInfo, TimelineEvent, PermissionGrant, ApprovalRequestPayload } from '../shared/types';

export interface NimbusAPI {
  // Tabs
  createTab: (url?: string) => Promise<TabInfo>;
  activateTab: (id: string) => Promise<TabInfo | null>;
  closeTab: (id: string) => Promise<TabInfo[]>;
  navigate: (id: string, url: string) => Promise<void>;
  goBack: (id: string) => Promise<void>;
  goForward: (id: string) => Promise<void>;
  reload: (id: string) => Promise<void>;
  getTabs: () => Promise<TabInfo[]>;

  // Sidebar Layout
  setSidebarState: (open: boolean, width?: number) => Promise<void>;

  // Timeline
  getTimeline: (taskId?: string) => Promise<TimelineEvent[]>;

  // Permissions & Approvals
  getPermissions: () => Promise<PermissionGrant[]>;
  revokePermission: (grantId: string) => Promise<void>;
  submitApprovalDecision: (planStepId: string, decision: 'approved' | 'denied') => Promise<void>;

  // LLM / Tasks
  startTask: (goal: string, mode: 'assist' | 'execute') => Promise<any>;
  cancelTask: (taskId: string) => Promise<void>;
  getMonthlyCost: () => Promise<number>;

  // Event Listeners
  onTabsUpdated: (callback: (tabs: TabInfo[]) => void) => () => void;
  onTimelineEvent: (callback: (event: TimelineEvent) => void) => () => void;
  onApprovalRequested: (callback: (request: ApprovalRequestPayload) => void) => () => void;
}

const nimbusApi: NimbusAPI = {
  createTab: (url) => ipcRenderer.invoke('tabs:create', url),
  activateTab: (id) => ipcRenderer.invoke('tabs:activate', id),
  closeTab: (id) => ipcRenderer.invoke('tabs:close', id),
  navigate: (id, url) => ipcRenderer.invoke('tabs:navigate', id, url),
  goBack: (id) => ipcRenderer.invoke('tabs:go-back', id),
  goForward: (id) => ipcRenderer.invoke('tabs:go-forward', id),
  reload: (id) => ipcRenderer.invoke('tabs:reload', id),
  getTabs: () => ipcRenderer.invoke('tabs:get-all'),

  setSidebarState: (open, width) => ipcRenderer.invoke('sidebar:set-state', open, width),

  getTimeline: (taskId) => ipcRenderer.invoke('timeline:get', taskId),

  getPermissions: () => ipcRenderer.invoke('permissions:get-all'),
  revokePermission: (grantId) => ipcRenderer.invoke('permissions:revoke', grantId),
  submitApprovalDecision: (planStepId, decision) => ipcRenderer.invoke('approval:submit', planStepId, decision),

  startTask: (goal, mode) => ipcRenderer.invoke('task:start', goal, mode),
  cancelTask: (taskId) => ipcRenderer.invoke('task:cancel', taskId),
  getMonthlyCost: () => ipcRenderer.invoke('llm:get-monthly-cost'),

  onTabsUpdated: (callback) => {
    const handler = (_: any, tabs: TabInfo[]) => callback(tabs);
    ipcRenderer.on('tabs-updated', handler);
    return () => ipcRenderer.removeListener('tabs-updated', handler);
  },
  onTimelineEvent: (callback) => {
    const handler = (_: any, event: TimelineEvent) => callback(event);
    ipcRenderer.on('timeline-event-emitted', handler);
    return () => ipcRenderer.removeListener('timeline-event-emitted', handler);
  },
  onApprovalRequested: (callback) => {
    const handler = (_: any, req: ApprovalRequestPayload) => callback(req);
    ipcRenderer.on('approval-requested', handler);
    return () => ipcRenderer.removeListener('approval-requested', handler);
  }
};

contextBridge.exposeInMainWorld('nimbus', nimbusApi);

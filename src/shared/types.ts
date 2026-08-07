export type AgentType = 'research' | 'form_fill' | 'summarizer';

export type RiskTier = 'read_only' | 'reversible_write' | 'irreversible';

export type PermissionType =
  | 'read_page'
  | 'fill_form'
  | 'click_reversible'
  | 'submit_form'
  | 'make_payment'
  | 'delete_data'
  | 'send_message';

export type GrantScope = 'one_time' | 'session' | 'standing';

export type TaskStatus =
  | 'planning'
  | 'awaiting_approval'
  | 'running'
  | 'blocked'
  | 'paused'
  | 'completed'
  | 'failed'
  | 'cancelled';

export type StepStatus =
  | 'pending'
  | 'running'
  | 'blocked'
  | 'awaiting_approval'
  | 'completed'
  | 'failed'
  | 'skipped';

export type EventType =
  | 'plan_created'
  | 'plan_revised'
  | 'step_started'
  | 'step_completed'
  | 'step_failed'
  | 'step_blocked'
  | 'permission_requested'
  | 'permission_granted'
  | 'permission_denied'
  | 'permission_revoked'
  | 'approval_requested'
  | 'approval_granted'
  | 'approval_denied'
  | 'navigation'
  | 'download_started'
  | 'download_completed'
  | 'llm_call'
  | 'task_completed'
  | 'task_cancelled';

export type EventActor = 'user' | 'agent' | 'system';

export interface TabInfo {
  id: string;
  url: string;
  title: string;
  faviconUrl?: string;
  taskId?: string;
  createdAt: number;
  lastActiveAt: number;
  isPinned: boolean;
  isActive: boolean;
}

export interface HistoryItem {
  id: number;
  url: string;
  title: string;
  visitedAt: number;
  visitSource: 'user' | 'agent';
  triggeringStepId?: string;
}

export interface DownloadItem {
  id: string;
  url: string;
  filePath: string;
  status: 'in_progress' | 'completed' | 'failed' | 'cancelled';
  source: 'user' | 'agent';
  triggeringStepId?: string;
  createdAt: number;
}

export interface BookmarkItem {
  id: string;
  url: string;
  title: string;
  folder?: string;
  createdAt: number;
}

export interface TaskRecord {
  id: string;
  goalText: string;
  status: TaskStatus;
  mode: 'assist' | 'execute';
  createdAt: number;
  completedAt?: number;
  stepBudget: number;
  timeBudgetMs: number;
  resultSummary?: string;
}

export interface PlanStepRecord {
  id: string;
  taskId: string;
  sequence: number;
  dependsOn?: string[];
  agentType: AgentType;
  actionDescription: string;
  riskTier: RiskTier;
  requiredScope: { site: string; permissionType: PermissionType };
  status: StepStatus;
  inputJson?: Record<string, any>;
  outputJson?: Record<string, any>;
  errorMessage?: string;
  startedAt?: number;
  completedAt?: number;
  revisedFromStepId?: string;
}

export interface PermissionGrant {
  id: string;
  agentType: AgentType;
  sitePattern: string;
  permissionType: PermissionType;
  scope: GrantScope;
  grantedAt: number;
  expiresAt?: number;
  revokedAt?: number;
  grantedViaTaskId?: string;
}

export interface ApprovalDecision {
  id: string;
  planStepId: string;
  actionSummary: string;
  decision: 'approved' | 'denied';
  decidedAt: number;
  selfCheckPassed: boolean;
  selfCheckNote?: string;
}

export interface TimelineEvent {
  id: string;
  taskId?: string;
  planStepId?: string;
  eventType: EventType;
  actor: EventActor;
  description: string;
  metadataJson?: Record<string, any>;
  timestamp: number;
}

export interface ApprovalRequestPayload {
  planStepId: string;
  actionSummary: string;
  agentType: AgentType;
  siteOrigin: string;
  dataPayload?: Record<string, any>;
  screenshotUrl?: string;
}

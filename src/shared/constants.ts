import { RiskTier } from './types';

export const TOOL_NAMES = [
  'search',
  'read_page',
  'open_tab',
  'close_tab',
  'fill_field',
  'submit_form',
  'make_payment',
  'delete_data',
  'send_message',
] as const;

export type ToolName = typeof TOOL_NAMES[number];

export const RISK_TIERS: Record<ToolName, RiskTier> = {
  search: 'read_only',
  read_page: 'read_only',
  open_tab: 'read_only',
  close_tab: 'read_only',
  fill_field: 'reversible_write',
  submit_form: 'irreversible',
  make_payment: 'irreversible',
  delete_data: 'irreversible',
  send_message: 'irreversible',
};

export const DEFAULT_MONTHLY_COST_CAP_USD = 30.0;
export const DEFAULT_STEP_BUDGET = 20;
export const DEFAULT_TIME_BUDGET_MS = 600000; // 10 minutes
export const DEFAULT_TAB_BUDGET = 8;

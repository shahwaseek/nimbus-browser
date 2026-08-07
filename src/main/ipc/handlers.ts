import { ipcMain, BrowserWindow } from 'electron';
import { TabManager } from '../tabs/tab-manager';
import { getTimelineEvents } from '../timeline/timeline-store';
import { listActiveGrants, revokeGrant } from '../permission-engine/grants-store';
import { generatePlan } from '../planner/planner';
import { executeTask, handleApprovalDecision } from '../planner/dispatcher';
import { getMonthlySpend } from '../llm-router/cost-meter';

export function registerIpcHandlers(tabManager: TabManager, getMainWindow: () => BrowserWindow | null) {
  // Tabs
  ipcMain.handle('tabs:create', (_, url) => tabManager.createTab(url));
  ipcMain.handle('tabs:activate', (_, id) => tabManager.activateTab(id));
  ipcMain.handle('tabs:close', (_, id) => tabManager.closeTab(id));
  ipcMain.handle('tabs:navigate', (_, id, url) => tabManager.navigate(id, url));
  ipcMain.handle('tabs:go-back', (_, id) => tabManager.goBack(id));
  ipcMain.handle('tabs:go-forward', (_, id) => tabManager.goForward(id));
  ipcMain.handle('tabs:reload', (_, id) => tabManager.reload(id));
  ipcMain.handle('tabs:get-all', () => tabManager.getTabInfos());

  // Sidebar
  ipcMain.handle('sidebar:set-state', (_, open, width) => tabManager.setSidebarState(open, width));

  // Timeline
  ipcMain.handle('timeline:get', (_, taskId) => getTimelineEvents(taskId));

  // Permissions
  ipcMain.handle('permissions:get-all', () => listActiveGrants());
  ipcMain.handle('permissions:revoke', (_, grantId) => revokeGrant(grantId));

  // Approvals & Tasks
  ipcMain.handle('approval:submit', async (_, planStepId, decision) => {
    await handleApprovalDecision(planStepId, decision, getMainWindow());
  });

  ipcMain.handle('task:start', async (_, goalText, mode) => {
    const plan = await generatePlan(goalText, mode);
    // Find task ID from DB
    const db = require('../memory/store').getDb();
    const taskRow = db.prepare(`SELECT id FROM tasks WHERE goal_text = ? ORDER BY created_at DESC LIMIT 1`).get(goalText) as any;
    if (taskRow) {
      executeTask(taskRow.id, getMainWindow());
    }
    return plan;
  });

  ipcMain.handle('task:cancel', (_, taskId) => {
    const db = require('../memory/store').getDb();
    db.prepare(`UPDATE tasks SET status = 'cancelled' WHERE id = ?`).run(taskId);
  });

  ipcMain.handle('llm:get-monthly-cost', () => {
    return getMonthlySpend();
  });
}

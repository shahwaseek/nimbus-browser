import { _electron as electron, test, expect } from '@playwright/test';
import path from 'path';

test.describe('Nimbus AI Browser E2E Suite', () => {
  test('Launches application and displays Chrome UI & AI Sidebar', async () => {
    // Launch Electron application
    const app = await electron.launch({
      args: [path.join(__dirname, '../../dist-electron/index.js')],
      executablePath: require('electron')
    });

    const window = await app.firstWindow();
    await window.waitForLoadState('domcontentloaded');

    // Verify Title & TabBar
    const title = await window.title();
    expect(title).toContain('Nimbus');

    // Verify AddressBar Mode Toggle Buttons
    const exploreBtn = window.locator('button:has-text("Explore")');
    const assistBtn = window.locator('button:has-text("Assist")');
    const executeBtn = window.locator('button:has-text("Execute")');

    await expect(exploreBtn).toBeVisible();
    await expect(assistBtn).toBeVisible();
    await expect(executeBtn).toBeVisible();

    // Verify AI Sidebar Tabs
    const aiWorkspaceTab = window.locator('button:has-text("AI Workspace")');
    const timelineTab = window.locator('button:has-text("Timeline")');
    const permissionsTab = window.locator('button:has-text("Permissions")');

    await expect(aiWorkspaceTab).toBeVisible();
    await expect(timelineTab).toBeVisible();
    await expect(permissionsTab).toBeVisible();

    await app.close();
  });
});

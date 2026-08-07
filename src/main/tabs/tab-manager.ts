import { BrowserWindow } from 'electron';
import { Tab } from './tab';
import { TabInfo } from '../../shared/types';

export class TabManager {
  private tabs: Map<string, Tab> = new Map();
  private activeTabId: string | null = null;
  private window: BrowserWindow | null = null;
  private topBarHeight: number = 80;
  private sidebarWidth: number = 380;
  private sidebarOpen: boolean = true;

  constructor() {}

  public setWindow(win: BrowserWindow) {
    this.window = win;
    this.window.on('resize', () => {
      this.updateActiveTabBounds();
    });
  }

  public createTab(url: string = 'https://www.google.com'): TabInfo {
    const tab = new Tab(url);
    this.tabs.set(tab.id, tab);

    if (!this.activeTabId) {
      this.activateTab(tab.id);
    } else {
      this.activateTab(tab.id);
    }

    this.notifyTabsUpdated();
    return tab.toInfo(true);
  }

  public activateTab(id: string): TabInfo | null {
    const targetTab = this.tabs.get(id);
    if (!targetTab || !this.window) return null;

    if (this.activeTabId && this.tabs.has(this.activeTabId)) {
      const currentActive = this.tabs.get(this.activeTabId)!;
      try {
        this.window.contentView.removeChildView(currentActive.view);
      } catch (e) {
        // Ignored if already removed
      }
    }

    this.activeTabId = id;
    targetTab.lastActiveAt = Date.now();
    this.window.contentView.addChildView(targetTab.view);
    this.updateActiveTabBounds();

    this.notifyTabsUpdated();
    return targetTab.toInfo(true);
  }

  public closeTab(id: string): TabInfo[] {
    const tab = this.tabs.get(id);
    if (!tab) return this.getTabInfos();

    if (this.window && this.activeTabId === id) {
      try {
        this.window.contentView.removeChildView(tab.view);
      } catch (e) {}
    }

    tab.destroy();
    this.tabs.delete(id);

    if (this.activeTabId === id) {
      const remaining = Array.from(this.tabs.values());
      if (remaining.length > 0) {
        const next = remaining[remaining.length - 1]!;
        this.activateTab(next.id);
      } else {
        this.activeTabId = null;
        this.createTab('https://www.google.com');
      }
    }

    this.notifyTabsUpdated();
    return this.getTabInfos();
  }

  public navigate(id: string, url: string): void {
    const tab = this.tabs.get(id);
    if (tab) {
      let finalUrl = url;
      if (!url.startsWith('http://') && !url.startsWith('https://')) {
        if (url.includes('.') && !url.includes(' ')) {
          finalUrl = `https://${url}`;
        } else {
          finalUrl = `https://www.google.com/search?q=${encodeURIComponent(url)}`;
        }
      }
      tab.view.webContents.loadURL(finalUrl);
    }
  }

  public goBack(id: string): void {
    const tab = this.tabs.get(id);
    if (tab && tab.view.webContents.canGoBack()) {
      tab.view.webContents.goBack();
    }
  }

  public goForward(id: string): void {
    const tab = this.tabs.get(id);
    if (tab && tab.view.webContents.canGoForward()) {
      tab.view.webContents.goForward();
    }
  }

  public reload(id: string): void {
    const tab = this.tabs.get(id);
    if (tab) {
      tab.view.webContents.reload();
    }
  }

  public setSidebarState(open: boolean, width: number = 380): void {
    this.sidebarOpen = open;
    this.sidebarWidth = width;
    this.updateActiveTabBounds();
  }

  public updateActiveTabBounds(): void {
    if (!this.window || !this.activeTabId) return;
    const tab = this.tabs.get(this.activeTabId);
    if (!tab) return;

    const bounds = this.window.getContentBounds();
    const currentSidebarWidth = this.sidebarOpen ? this.sidebarWidth : 0;
    const viewBounds = {
      x: 0,
      y: this.topBarHeight,
      width: Math.max(100, bounds.width - currentSidebarWidth),
      height: Math.max(100, bounds.height - this.topBarHeight)
    };

    tab.view.setBounds(viewBounds);
  }

  public getActiveTab(): Tab | null {
    return this.activeTabId ? this.tabs.get(this.activeTabId) || null : null;
  }

  public getTabInfos(): TabInfo[] {
    return Array.from(this.tabs.values()).map((t) => t.toInfo(t.id === this.activeTabId));
  }

  private notifyTabsUpdated(): void {
    if (this.window && !this.window.isDestroyed()) {
      this.window.webContents.send('tabs-updated', this.getTabInfos());
    }
  }
}

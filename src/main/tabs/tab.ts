import { WebContentsView, BrowserWindow } from 'electron';
import { TabInfo } from '../../shared/types';
import { cryptoNative } from '../memory/crypto';
import { eventBus } from '../timeline/event-bus';

export class Tab {
  public readonly id: string;
  public url: string;
  public title: string;
  public faviconUrl?: string;
  public taskId?: string;
  public createdAt: number;
  public lastActiveAt: number;
  public isPinned: boolean;
  public view: WebContentsView;

  constructor(initialUrl: string = 'https://www.google.com') {
    this.id = cryptoNative.randomUUID();
    this.url = initialUrl;
    this.title = 'New Tab';
    this.createdAt = Date.now();
    this.lastActiveAt = Date.now();
    this.isPinned = false;

    this.view = new WebContentsView();
    this.view.webContents.loadURL(initialUrl);

    this.view.webContents.on('page-title-updated', (_, title) => {
      this.title = title;
    });

    this.view.webContents.on('did-navigate', (_, url) => {
      this.url = url;
      eventBus.emitEvent({
        eventType: 'navigation',
        actor: 'user',
        description: `Navigated to ${url}`,
        metadataJson: { tabId: this.id, url }
      });
    });

    this.view.webContents.on('page-favicon-updated', (_, favicons) => {
      if (favicons.length > 0) {
        this.faviconUrl = favicons[0];
      }
    });
  }

  public toInfo(isActive: boolean): TabInfo {
    return {
      id: this.id,
      url: this.url,
      title: this.title,
      faviconUrl: this.faviconUrl,
      taskId: this.taskId,
      createdAt: this.createdAt,
      lastActiveAt: this.lastActiveAt,
      isPinned: this.isPinned,
      isActive
    };
  }

  public destroy() {
    // Clean up webContentsView
  }
}

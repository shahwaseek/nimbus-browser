import { EventEmitter } from 'events';
import { logTimelineEvent, EmitEventParams } from './timeline-store';
import { TimelineEvent } from '../../shared/types';
import { BrowserWindow } from 'electron';

class TimelineEventBus extends EventEmitter {
  private mainWindow: BrowserWindow | null = null;

  public setMainWindow(win: BrowserWindow) {
    this.mainWindow = win;
  }

  public emitEvent(params: EmitEventParams): TimelineEvent {
    const event = logTimelineEvent(params);
    this.emit('timeline_event', event);

    if (this.mainWindow && !this.mainWindow.isDestroyed()) {
      this.mainWindow.webContents.send('timeline-event-emitted', event);
    }

    return event;
  }
}

export const eventBus = new TimelineEventBus();

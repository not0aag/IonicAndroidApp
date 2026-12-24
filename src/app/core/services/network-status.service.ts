import { Injectable, OnDestroy } from '@angular/core';
import { Network } from '@capacitor/network';
import { BehaviorSubject, Observable } from 'rxjs';

@Injectable({ providedIn: 'root' })
export class NetworkStatusService implements OnDestroy {
  private readonly onlineSubject = new BehaviorSubject<boolean>(
    typeof navigator === 'undefined' ? true : navigator.onLine
  );
  private listenerHandle: { remove: () => Promise<void> } | null = null;
  private started = false;

  readonly online$: Observable<boolean> = this.onlineSubject.asObservable();

  get online(): boolean {
    return this.onlineSubject.value;
  }

  async start(): Promise<void> {
    if (this.started) {
      return;
    }
    this.started = true;

    try {
      const status = await Network.getStatus();
      this.onlineSubject.next(status.connected);
      this.listenerHandle = await Network.addListener('networkStatusChange', (next) => {
        this.onlineSubject.next(next.connected);
      });
    } catch {
      this.bindBrowserEvents();
    }
  }

  ngOnDestroy(): void {
    void this.listenerHandle?.remove();
    if (typeof window !== 'undefined') {
      window.removeEventListener('online', this.onBrowserOnline);
      window.removeEventListener('offline', this.onBrowserOffline);
    }
  }

  private bindBrowserEvents(): void {
    if (typeof window === 'undefined') {
      return;
    }
    window.addEventListener('online', this.onBrowserOnline);
    window.addEventListener('offline', this.onBrowserOffline);
    this.onlineSubject.next(navigator.onLine);
  }

  private readonly onBrowserOnline = (): void => {
    this.onlineSubject.next(true);
  };

  private readonly onBrowserOffline = (): void => {
    this.onlineSubject.next(false);
  };
}

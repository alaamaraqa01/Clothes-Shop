import { isPlatformBrowser } from '@angular/common';
import { Injectable, PLATFORM_ID, inject, signal } from '@angular/core';

@Injectable({ providedIn: 'root' })
export class ToastService {
  private readonly isBrowser = isPlatformBrowser(inject(PLATFORM_ID));
  private timer = 0;
  readonly message = signal<string | null>(null);

  show(message: string): void {
    this.message.set(message);
    if (!this.isBrowser) {
      return;
    }
    window.clearTimeout(this.timer);
    this.timer = window.setTimeout(() => this.message.set(null), 2600);
  }

  dismiss(): void {
    this.message.set(null);
    if (this.isBrowser) {
      window.clearTimeout(this.timer);
    }
  }
}

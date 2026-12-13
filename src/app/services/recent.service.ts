import { isPlatformBrowser } from '@angular/common';
import { Injectable, PLATFORM_ID, afterNextRender, effect, inject, signal } from '@angular/core';

const STORAGE_KEY = 'velora-recent';

@Injectable({ providedIn: 'root' })
export class RecentService {
  private readonly isBrowser = isPlatformBrowser(inject(PLATFORM_ID));
  readonly ready = signal(false);
  readonly slugs = signal<string[]>([]);

  constructor() {
    afterNextRender(() => {
      const stored = this.read();
      this.slugs.update((current) => [...new Set([...current, ...stored])].slice(0, 8));
      this.ready.set(true);
    });

    effect(() => {
      const snapshot = this.slugs();
      if (!this.ready() || !this.isBrowser) {
        return;
      }
      localStorage.setItem(STORAGE_KEY, JSON.stringify(snapshot));
    });
  }

  remember(slug: string): void {
    this.slugs.update((list) => [slug, ...list.filter((item) => item !== slug)].slice(0, 8));
  }

  private read(): string[] {
    if (!this.isBrowser) {
      return [];
    }
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) {
        return [];
      }
      const parsed: unknown = JSON.parse(raw);
      return Array.isArray(parsed) ? parsed.filter((slug): slug is string => typeof slug === 'string') : [];
    } catch {
      return [];
    }
  }
}

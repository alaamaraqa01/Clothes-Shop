import { isPlatformBrowser } from '@angular/common';
import { Injectable, PLATFORM_ID, afterNextRender, effect, inject, signal } from '@angular/core';

const STORAGE_KEY = 'velora-wishlist';

@Injectable({ providedIn: 'root' })
export class WishlistService {
  private readonly isBrowser = isPlatformBrowser(inject(PLATFORM_ID));
  readonly ready = signal(false);
  readonly ids = signal<string[]>([]);

  constructor() {
    afterNextRender(() => {
      const stored = this.read();
      this.ids.update((current) => [...new Set([...stored, ...current])]);
      this.ready.set(true);
    });

    effect(() => {
      const snapshot = this.ids();
      if (!this.ready() || !this.isBrowser) {
        return;
      }
      localStorage.setItem(STORAGE_KEY, JSON.stringify(snapshot));
    });
  }

  toggle(productId: string): boolean {
    const saved = this.ids().includes(productId);
    this.ids.update((list) =>
      saved ? list.filter((id) => id !== productId) : [productId, ...list],
    );
    return !saved;
  }

  has(productId: string): boolean {
    return this.ids().includes(productId);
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
      return Array.isArray(parsed) ? parsed.filter((id): id is string => typeof id === 'string') : [];
    } catch {
      return [];
    }
  }
}

import { isPlatformBrowser } from '@angular/common';
import { Injectable, PLATFORM_ID, afterNextRender, computed, effect, inject, signal } from '@angular/core';
import { CartDetail, CartLine, roundMoney } from '../models/store.models';
import { CatalogService } from './catalog.service';
import { ToastService } from './toast.service';

const STORAGE_KEY = 'velora-cart';

function isCartLine(value: unknown): value is CartLine {
  if (!value || typeof value !== 'object') {
    return false;
  }
  const line = value as CartLine;
  return (
    typeof line.productId === 'string' &&
    typeof line.size === 'string' &&
    typeof line.color === 'string' &&
    typeof line.quantity === 'number' &&
    line.quantity > 0
  );
}

function lineKey(line: Pick<CartLine, 'productId' | 'size' | 'color'>): string {
  return `${line.productId}|${line.size}|${line.color}`;
}

function mergeLines(stored: CartLine[], current: CartLine[]): CartLine[] {
  const map = new Map<string, CartLine>();
  for (const line of [...stored, ...current]) {
    const key = lineKey(line);
    const existing = map.get(key);
    if (!existing) {
      map.set(key, { ...line });
    } else {
      existing.quantity = Math.max(existing.quantity, line.quantity);
    }
  }
  return [...map.values()];
}

@Injectable({ providedIn: 'root' })
export class CartService {
  private readonly catalog = inject(CatalogService);
  private readonly toast = inject(ToastService);
  private readonly isBrowser = isPlatformBrowser(inject(PLATFORM_ID));
  readonly ready = signal(false);
  readonly items = signal<CartLine[]>([]);

  readonly detailed = computed<CartDetail[]>(() =>
    this.items()
      .map((line) => {
        const product = this.catalog.getById(line.productId);
        if (!product) {
          return null;
        }
        return {
          ...line,
          product,
          lineTotal: roundMoney(product.price * line.quantity),
        };
      })
      .filter((line): line is CartDetail => line !== null),
  );

  readonly count = computed(() => this.detailed().reduce((sum, line) => sum + line.quantity, 0));
  readonly subtotal = computed(() => roundMoney(this.detailed().reduce((sum, line) => sum + line.lineTotal, 0)));

  constructor() {
    afterNextRender(() => {
      const stored = this.read();
      this.items.update((current) => mergeLines(stored, current));
      this.ready.set(true);
    });

    effect(() => {
      const snapshot = this.items();
      if (!this.ready() || !this.isBrowser) {
        return;
      }
      localStorage.setItem(STORAGE_KEY, JSON.stringify(snapshot));
    });

    effect(() => {
      if (!this.catalog.ready() || !this.ready()) {
        return;
      }
      const known = this.items().filter((line) => this.catalog.getById(line.productId));
      if (known.length !== this.items().length) {
        this.items.set(known);
      }
    });
  }

  add(productId: string, size: string, color: string, quantity = 1): { ok: true } | { ok: false; reason: string } {
    const product = this.catalog.getById(productId);
    if (!product) {
      return { ok: false, reason: 'That piece is no longer listed.' };
    }
    if (product.stock <= 0) {
      return { ok: false, reason: 'This piece is sold out.' };
    }
    const existing = this.items().find(
      (line) => line.productId === productId && line.size === size && line.color === color,
    );
    const nextQuantity = (existing?.quantity ?? 0) + quantity;
    if (nextQuantity > product.stock) {
      return { ok: false, reason: `Only ${product.stock} left.` };
    }
    if (existing) {
      this.items.update((lines) =>
        lines.map((line) =>
          line.productId === productId && line.size === size && line.color === color
            ? { ...line, quantity: nextQuantity }
            : line,
        ),
      );
    } else {
      this.items.update((lines) => [...lines, { productId, size, color, quantity }]);
    }
    this.toast.show('Added to cart');
    return { ok: true };
  }

  updateQuantity(line: Pick<CartLine, 'productId' | 'size' | 'color'>, quantity: number): void {
    if (quantity < 1) {
      this.remove(line);
      return;
    }
    const product = this.catalog.getById(line.productId);
    if (!product) {
      this.remove(line);
      return;
    }
    const next = Math.min(quantity, product.stock);
    if (next < quantity) {
      this.toast.show(`Only ${product.stock} left.`);
    }
    this.items.update((lines) =>
      lines.map((item) => (lineKey(item) === lineKey(line) ? { ...item, quantity: next } : item)),
    );
  }

  remove(line: Pick<CartLine, 'productId' | 'size' | 'color'>): void {
    this.items.update((lines) => lines.filter((item) => lineKey(item) !== lineKey(line)));
  }

  clear(): void {
    this.items.set([]);
  }

  private read(): CartLine[] {
    if (!this.isBrowser) {
      return [];
    }
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) {
        return [];
      }
      const parsed: unknown = JSON.parse(raw);
      return Array.isArray(parsed) ? parsed.filter(isCartLine) : [];
    } catch {
      return [];
    }
  }
}

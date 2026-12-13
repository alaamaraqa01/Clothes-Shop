import { isPlatformBrowser } from '@angular/common';
import { Injectable, PLATFORM_ID, afterNextRender, effect, inject, signal } from '@angular/core';
import { CustomerDetails, Order, OrderItem } from '../models/store.models';
import { CartService } from './cart.service';

const STORAGE_KEY = 'velora-orders';

function isOrder(value: unknown): value is Order {
  if (!value || typeof value !== 'object') {
    return false;
  }
  const order = value as Order;
  return typeof order.id === 'string' && Array.isArray(order.items) && !!order.customer;
}

@Injectable({ providedIn: 'root' })
export class OrderService {
  private readonly cart = inject(CartService);
  private readonly isBrowser = isPlatformBrowser(inject(PLATFORM_ID));
  readonly ready = signal(false);
  readonly orders = signal<Order[]>([]);

  constructor() {
    afterNextRender(() => {
      const stored = this.read();
      this.orders.update((current) => {
        const ids = new Set(current.map((order) => order.id));
        return [...current, ...stored.filter((order) => !ids.has(order.id))];
      });
      this.ready.set(true);
    });

    effect(() => {
      const snapshot = this.orders();
      if (!this.ready() || !this.isBrowser) {
        return;
      }
      localStorage.setItem(STORAGE_KEY, JSON.stringify(snapshot));
    });
  }

  place(input: {
    customer: CustomerDetails;
    promo: string | null;
    discount: number;
    shipping: number;
  }): Order | null {
    const lines = this.cart.detailed();
    if (!lines.length) {
      return null;
    }
    const subtotal = this.cart.subtotal();
    const items: OrderItem[] = lines.map((line) => ({
      productId: line.productId,
      slug: line.product.slug,
      name: line.product.name,
      image: line.product.image,
      kit: line.product.kit,
      category: line.product.category,
      swatch: line.product.colors[0]?.hex ?? '#cfc6ba',
      size: line.size,
      color: line.color,
      quantity: line.quantity,
      unitPrice: line.product.price,
      lineTotal: line.lineTotal,
    }));
    const order: Order = {
      id: `VL${Math.floor(100000 + Math.random() * 900000)}`,
      createdAt: new Date().toISOString(),
      items,
      customer: input.customer,
      promo: input.promo,
      subtotal,
      discount: input.discount,
      shipping: input.shipping,
      total: Math.round((subtotal - input.discount + input.shipping) * 100) / 100,
      };
    this.orders.update((list) => [order, ...list]);
    this.cart.clear();
    return order;
  }

  get(id: string | null | undefined): Order | undefined {
    return this.orders().find((order) => order.id === id);
  }

  private read(): Order[] {
    if (!this.isBrowser) {
      return [];
    }
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) {
        return [];
      }
      const parsed: unknown = JSON.parse(raw);
      return Array.isArray(parsed) ? parsed.filter(isOrder) : [];
    } catch {
      return [];
    }
  }
}

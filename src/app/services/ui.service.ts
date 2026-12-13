import { Injectable, signal } from '@angular/core';

@Injectable({ providedIn: 'root' })
export class UiService {
  readonly cartOpen = signal(false);
  readonly navOpen = signal(false);
  readonly filtersOpen = signal(false);

  openCart(): void {
    this.navOpen.set(false);
    this.filtersOpen.set(false);
    this.cartOpen.set(true);
  }

  closeCart(): void {
    this.cartOpen.set(false);
  }

  toggleNav(): void {
    this.cartOpen.set(false);
    this.filtersOpen.set(false);
    this.navOpen.update((open) => !open);
  }

  openFilters(): void {
    this.cartOpen.set(false);
    this.navOpen.set(false);
    this.filtersOpen.set(true);
  }

  closeFilters(): void {
    this.filtersOpen.set(false);
  }

  closeNav(): void {
    this.navOpen.set(false);
  }

  closeAll(): void {
    this.cartOpen.set(false);
    this.navOpen.set(false);
    this.filtersOpen.set(false);
  }
}

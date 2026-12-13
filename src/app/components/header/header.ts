import { Component, computed, inject, signal } from '@angular/core';
import { Router, RouterLink, RouterLinkActive } from '@angular/router';
import { CatalogService } from '../../services/catalog.service';
import { CartService } from '../../services/cart.service';
import { UiService } from '../../services/ui.service';
import { WishlistService } from '../../services/wishlist.service';

@Component({
  selector: 'app-header',
  imports: [RouterLink, RouterLinkActive],
  templateUrl: './header.html',
})
export class Header {
  protected readonly catalog = inject(CatalogService);
  protected readonly cart = inject(CartService);
  protected readonly wishlist = inject(WishlistService);
  protected readonly ui = inject(UiService);
  private readonly router = inject(Router);

  protected readonly query = signal('');
  protected readonly searchFocused = signal(false);
  protected readonly suggestions = computed(() => {
    const query = this.query().trim();
    if (query.length < 2) {
      return [];
    }
    return this.catalog.search(query).slice(0, 6);
  });

  protected onQuery(event: Event): void {
    this.query.set((event.target as HTMLInputElement).value);
  }

  protected submitSearch(event: Event): void {
    event.preventDefault();
    const query = this.query().trim();
    if (!query) {
      return;
    }
    this.searchFocused.set(false);
    void this.router.navigate(['/search'], { queryParams: { q: query } });
  }
}

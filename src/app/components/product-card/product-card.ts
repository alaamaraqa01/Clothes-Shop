import { Component, computed, inject, input } from '@angular/core';
import { RouterLink } from '@angular/router';
import { Product, percentOff } from '../../models/store.models';
import { MoneyPipe } from '../../pipes/money.pipe';
import { CatalogService } from '../../services/catalog.service';
import { WishlistService } from '../../services/wishlist.service';
import { ProductVisual } from '../product-visual/product-visual';

@Component({
  selector: 'app-product-card',
  imports: [RouterLink, MoneyPipe, ProductVisual],
  templateUrl: './product-card.html',
})
export class ProductCard {
  readonly product = input.required<Product>();
  private readonly catalog = inject(CatalogService);
  private readonly wishlist = inject(WishlistService);

  protected readonly categoryName = computed(() => this.catalog.category(this.product().category)?.name ?? '');
  protected readonly sale = computed(() => percentOff(this.product().price, this.product().compareAtPrice));
  protected readonly saved = computed(() => this.wishlist.ids().includes(this.product().id));

  protected toggleSaved(): void {
    this.wishlist.toggle(this.product().id);
  }
}

import { Component, computed, inject } from '@angular/core';
import { Title } from '@angular/platform-browser';
import { RouterLink } from '@angular/router';
import { ProductCard } from '../../components/product-card/product-card';
import { Product } from '../../models/store.models';
import { CatalogService } from '../../services/catalog.service';
import { WishlistService } from '../../services/wishlist.service';

@Component({
  selector: 'app-wishlist',
  imports: [RouterLink, ProductCard],
  templateUrl: './wishlist.html',
})
export class WishlistPage {
  private readonly catalog = inject(CatalogService);
  protected readonly wishlist = inject(WishlistService);
  protected readonly products = computed(() =>
    this.wishlist
      .ids()
      .map((id) => this.catalog.getById(id))
      .filter((item): item is Product => !!item),
  );

  constructor() {
    inject(Title).setTitle('Wishlist · VELORA');
  }
}

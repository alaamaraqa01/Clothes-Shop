import { Component, computed, inject } from '@angular/core';
import { Title } from '@angular/platform-browser';
import { RouterLink } from '@angular/router';
import { Product } from '../../models/store.models';
import { ProductCard } from '../../components/product-card/product-card';
import { ProductVisual } from '../../components/product-visual/product-visual';
import { CatalogService } from '../../services/catalog.service';

@Component({
  selector: 'app-home',
  imports: [RouterLink, ProductCard, ProductVisual],
  templateUrl: './home.html',
})
export class HomePage {
  protected readonly catalog = inject(CatalogService);
  protected readonly heroShirts = computed(() =>
    this.catalog.clubs
      .slice(0, 3)
      .map((club) => this.catalog.clubCover(club.slug))
      .filter((shirt): shirt is Product => !!shirt),
  );
  protected readonly onSale = computed(() => this.catalog.onSale(4));
  protected readonly bestsellers = computed(() => this.catalog.withBadge('Hot', 4));
  protected readonly newest = computed(() => this.catalog.withBadge('New', 4));
  protected readonly sportPicks = computed(() => this.catalog.byCategory('sport').slice(0, 4));

  constructor() {
    inject(Title).setTitle('VELORA — Clothes, club kits, and sport');
  }

  protected tone(slug: string): string {
    switch (slug) {
      case 'sport':
        return '#d7ebe3';
      case 'football':
        return '#d9e4f2';
      case 'hoodies':
        return '#f3e3d4';
      case 'jackets':
        return '#e4e0f2';
      case 't-shirts':
        return '#f8e7dc';
      case 'shirts':
        return '#dcecea';
      default:
        return '#e7ebf0';
    }
  }
}

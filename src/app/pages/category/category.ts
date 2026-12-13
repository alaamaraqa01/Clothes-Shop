import { NgTemplateOutlet } from '@angular/common';
import { Component, computed, effect, inject, signal, untracked } from '@angular/core';
import { Title } from '@angular/platform-browser';
import { ActivatedRoute, RouterLink, RouterLinkActive } from '@angular/router';
import { toSignal } from '@angular/core/rxjs-interop';
import { ProductCard } from '../../components/product-card/product-card';
import { SortKey, SportType } from '../../models/store.models';
import { MoneyPipe } from '../../pipes/money.pipe';
import { CatalogService } from '../../services/catalog.service';
import { UiService } from '../../services/ui.service';
import { NotFoundPage } from '../not-found/not-found';

@Component({
  selector: 'app-category',
  imports: [NgTemplateOutlet, RouterLink, RouterLinkActive, ProductCard, MoneyPipe, NotFoundPage],
  templateUrl: './category.html',
})
export class CategoryPage {
  private readonly route = inject(ActivatedRoute);
  private readonly title = inject(Title);
  protected readonly catalog = inject(CatalogService);
  protected readonly ui = inject(UiService);
  private readonly paramMap = toSignal(this.route.paramMap, { initialValue: this.route.snapshot.paramMap });

  protected readonly genders = ['All', 'Women', 'Men', 'Unisex'] as const;
  protected readonly sportTypes = ['Training', 'Running', 'Gym', 'Outerwear'] as const;
  protected readonly gender = signal<(typeof this.genders)[number]>('All');
  protected readonly size = signal('All');
  protected readonly color = signal('All');
  protected readonly sportType = signal<'All' | SportType>('All');
  protected readonly maxPrice = signal(150);
  protected readonly sort = signal<SortKey>('featured');

  protected readonly category = computed(() => this.catalog.category(this.paramMap().get('category')));
  protected readonly club = computed(() => this.catalog.club(this.paramMap().get('club')));
  protected readonly unknownClub = computed(() => !!this.paramMap().get('club') && !this.club());

  protected readonly base = computed(() => {
    const category = this.category();
    if (!category || this.unknownClub()) {
      return [];
    }
    return this.catalog.byCategory(category.slug, this.club()?.slug);
  });

  protected readonly availableSizes = computed(() => {
    const sizes = new Set<string>();
    for (const product of this.base()) {
      for (const size of product.sizes) {
        sizes.add(size);
      }
    }
    return [...sizes];
  });

  protected readonly colorOptions = computed(() => {
    const colors = new Map<string, string>();
    for (const product of this.base()) {
      for (const color of product.colors) {
        if (!colors.has(color.name)) {
          colors.set(color.name, color.hex);
        }
      }
    }
    return [...colors.entries()].map(([name, hex]) => ({ name, hex }));
  });

  protected readonly visible = computed(() => {
    const gender = this.gender();
    const size = this.size();
    const color = this.color();
    const sportType = this.sportType();
    const maxPrice = this.maxPrice();
    const list = this.base().filter((product) => {
      if (gender !== 'All' && product.gender !== gender) {
        return false;
      }
      if (size !== 'All' && !product.sizes.includes(size)) {
        return false;
      }
      if (color !== 'All' && !product.colors.some((item) => item.name === color)) {
        return false;
      }
      if (sportType !== 'All' && product.sportType !== sportType) {
        return false;
      }
      if (maxPrice < 150 && product.price > maxPrice) {
        return false;
      }
      return true;
    });
    const sorted = [...list];
    switch (this.sort()) {
      case 'price-asc':
        sorted.sort((a, b) => a.price - b.price);
        break;
      case 'price-desc':
        sorted.sort((a, b) => b.price - a.price);
        break;
      case 'rating':
        sorted.sort((a, b) => b.rating - a.rating);
        break;
      case 'newest':
        sorted.sort((a, b) => Number(b.badge === 'New') - Number(a.badge === 'New'));
        break;
      case 'featured':
        break;
    }
    return sorted;
  });

  protected readonly filterCount = computed(() => {
    let count = 0;
    if (this.gender() !== 'All') count += 1;
    if (this.size() !== 'All') count += 1;
    if (this.color() !== 'All') count += 1;
    if (this.sportType() !== 'All') count += 1;
    if (this.maxPrice() < 150) count += 1;
    return count;
  });

  constructor() {
    effect(() => {
      this.paramMap();
      untracked(() => {
        this.clearFilters();
        this.ui.closeFilters();
      });
    });

    effect(() => {
      if (this.catalog.loading()) {
        return;
      }
      const category = this.category();
      const club = this.club();
      if (!category || (!!this.paramMap().get('club') && !club)) {
        this.title.setTitle('Not found · VELORA');
        return;
      }
      this.title.setTitle(`${club ? `${club.name} · ` : ''}${category.name} · VELORA`);
    });
  }

  protected setSort(event: Event): void {
    this.sort.set((event.target as HTMLSelectElement).value as SortKey);
  }

  protected setMax(event: Event): void {
    this.maxPrice.set(Number((event.target as HTMLInputElement).value));
  }

  protected clearFilters(): void {
    this.gender.set('All');
    this.size.set('All');
    this.color.set('All');
    this.sportType.set('All');
    this.maxPrice.set(150);
    this.sort.set('featured');
  }
}

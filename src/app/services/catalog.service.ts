import { httpResource } from '@angular/common/http';
import { DOCUMENT, Injectable, REQUEST, computed, inject } from '@angular/core';
import { coverShirt } from '../catalog-query';
import { Badge, Category, CategorySlug, Club, Product } from '../models/store.models';

export interface CatalogPayload {
  categories: Category[];
  clubs: Club[];
  products: Product[];
}

const EMPTY: CatalogPayload = { categories: [], clubs: [], products: [] };

function categoryAliases(slug: CategorySlug): string {
  switch (slug) {
    case 'pants':
      return 'pants paints trousers jeans sweatpants';
    case 'football':
      return 'football soccer kit jersey club';
    case 't-shirts':
      return 't-shirts tshirts tees';
    case 'hoodies':
      return 'hoodies sweatshirts fleece';
    case 'shirts':
      return 'shirts oxford button-down';
    default:
      return slug;
  }
}

function parsePayload(value: unknown): CatalogPayload {
  if (!value || typeof value !== 'object') {
    return EMPTY;
  }
  const data = value as Partial<CatalogPayload>;
  return {
    categories: Array.isArray(data.categories) ? data.categories : [],
    clubs: Array.isArray(data.clubs) ? data.clubs : [],
    products: Array.isArray(data.products) ? data.products : [],
  };
}

@Injectable({ providedIn: 'root' })
export class CatalogService {
  private readonly request = inject(REQUEST, { optional: true });
  private readonly document = inject(DOCUMENT);
  private readonly resource = httpResource<CatalogPayload>(() => this.catalogUrl(), {
    defaultValue: EMPTY,
    parse: parsePayload,
  });
  private readonly snapshot = computed(() => this.resource.value());

  get categories(): Category[] {
    return this.snapshot().categories;
  }

  get clubs(): Club[] {
    return this.snapshot().clubs;
  }

  get products(): Product[] {
    return this.snapshot().products;
  }

  loading(): boolean {
    const status = this.resource.status();
    return status === 'idle' || status === 'loading' || status === 'reloading';
  }

  failed(): boolean {
    return this.resource.status() === 'error';
  }

  ready(): boolean {
    return this.resource.status() === 'resolved';
  }

  category(slug: string | null | undefined): Category | undefined {
    return this.categories.find((item) => item.slug === slug);
  }

  club(slug: string | null | undefined): Club | undefined {
    return this.clubs.find((item) => item.slug === slug);
  }

  clubCover(slug: string): Product | null {
    return coverShirt(this.products, slug);
  }

  getById(id: string): Product | undefined {
    return this.products.find((product) => product.id === id);
  }

  getBySlug(slug: string | null | undefined): Product | undefined {
    return this.products.find((product) => product.slug === slug);
  }

  byCategory(slug: CategorySlug, clubSlug?: string): Product[] {
    return this.products.filter(
      (product) => product.category === slug && (!clubSlug || product.club === clubSlug),
    );
  }

  related(product: Product, count = 4): Product[] {
    return this.products
      .filter((item) => item.category === product.category && item.id !== product.id)
      .sort((a, b) => Number(b.club === product.club) - Number(a.club === product.club))
      .slice(0, count);
  }

  search(query: string): Product[] {
    const terms = query.toLowerCase().split(/\s+/).filter(Boolean);
    if (!terms.length) {
      return [];
    }
    return this.products.filter((product) => {
      const clubName = product.club ? (this.club(product.club)?.name ?? '') : '';
      const categoryName = this.category(product.category)?.name ?? '';
      const haystack = [
        product.name,
        product.description,
        product.gender,
        product.sportType ?? '',
        clubName,
        categoryName,
        product.category,
        categoryAliases(product.category),
        ...product.colors.map((color) => color.name),
      ]
        .join(' ')
        .toLowerCase();
      return terms.every((term) => haystack.includes(term));
    });
  }

  withBadge(badge: Badge, count: number): Product[] {
    const flagged = this.products.filter((product) => product.badge === badge && product.stock > 0);
    if (flagged.length >= count) {
      return flagged.slice(0, count);
    }
    const rest = this.products.filter((product) => product.badge !== badge && product.stock > 0);
    return [...flagged, ...rest].slice(0, count);
  }

  onSale(count = 8): Product[] {
    return this.products
      .filter((product) => product.compareAtPrice && product.compareAtPrice > product.price && product.stock > 0)
      .slice(0, count);
  }

  private catalogUrl(): string {
    const requestUrl = this.request?.url;
    if (requestUrl) {
      try {
        return new URL('/api/catalog', requestUrl).href;
      } catch {
        // The incoming request URL was not absolute. Fall through to the document origin.
      }
    }
    const origin = this.document.location?.origin;
    if (origin && origin !== 'null') {
      return `${origin}/api/catalog`;
    }
    return '/api/catalog';
  }
}

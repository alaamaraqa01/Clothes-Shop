import { Badge, Category, CategorySlug, Club, Product } from './models/store.models';

export interface CatalogPayload {
  categories: Category[];
  clubs: Club[];
  products: Product[];
}

export interface ProductQuery {
  category?: string;
  club?: string;
  q?: string;
  badge?: string;
  sale?: boolean;
  limit?: number;
  offset?: number;
}

export interface ProductPage {
  total: number;
  products: Product[];
}

export interface ClubCard extends Club {
  shirt: Product | null;
}

export interface HomeView {
  hero: Product[];
  clubs: ClubCard[];
  sale: Product[];
  bestsellers: Product[];
  newest: Product[];
  sport: Product[];
}

export function coverShirt(products: Product[], clubSlug: string): Product | null {
  const own = products.filter((product) => product.club === clubSlug && product.image);
  return own.find((product) => /\bhome\b/i.test(product.name)) ?? own[0] ?? null;
}

export function queryProducts(products: Product[], query: ProductQuery): ProductPage {
  const terms = (query.q ?? '').toLowerCase().split(/\s+/).filter(Boolean);
  const matched = products.filter((product) => {
    if (query.category && product.category !== query.category) {
      return false;
    }
    if (query.club && product.club !== query.club) {
      return false;
    }
    if (query.badge && product.badge !== query.badge) {
      return false;
    }
    if (query.sale && !(product.compareAtPrice && product.compareAtPrice > product.price)) {
      return false;
    }
    if (!terms.length) {
      return true;
    }
    const haystack = [product.name, product.description, product.category, product.club ?? '', product.gender]
      .join(' ')
      .toLowerCase();
    return terms.every((term) => haystack.includes(term));
  });
  const offset = Math.max(0, query.offset ?? 0);
  const limit = query.limit === undefined ? matched.length : Math.max(0, query.limit);
  return { total: matched.length, products: matched.slice(offset, offset + limit) };
}

export function productBySlug(products: Product[], slug: string): Product | undefined {
  return products.find((product) => product.slug === slug);
}

export function homeView(catalog: CatalogPayload): HomeView {
  return {
    hero: catalog.clubs
      .slice(0, 3)
      .map((club) => coverShirt(catalog.products, club.slug))
      .filter((shirt): shirt is Product => !!shirt),
    clubs: catalog.clubs.map((club) => ({ ...club, shirt: coverShirt(catalog.products, club.slug) })),
    sale: onSale(catalog.products, 4),
    bestsellers: withBadge(catalog.products, 'Hot', 4),
    newest: withBadge(catalog.products, 'New', 4),
    sport: catalog.products.filter((product) => product.category === 'sport').slice(0, 4),
  };
}

export function onSale(products: Product[], count: number): Product[] {
  return products
    .filter((product) => product.compareAtPrice && product.compareAtPrice > product.price && product.stock > 0)
    .slice(0, count);
}

export function byCategory(products: Product[], slug: CategorySlug, clubSlug?: string): Product[] {
  return products.filter((product) => product.category === slug && (!clubSlug || product.club === clubSlug));
}

function withBadge(products: Product[], badge: Badge, count: number): Product[] {
  const flagged = products.filter((product) => product.badge === badge && product.stock > 0);
  if (flagged.length >= count) {
    return flagged.slice(0, count);
  }
  const rest = products.filter((product) => product.badge !== badge && product.stock > 0);
  return [...flagged, ...rest].slice(0, count);
}

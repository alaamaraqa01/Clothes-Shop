export type CategorySlug =
  | 'sport'
  | 'football'
  | 'hoodies'
  | 'jackets'
  | 't-shirts'
  | 'shirts'
  | 'pants';

export type Gender = 'Women' | 'Men' | 'Unisex';
export type Badge = 'New' | 'Sale' | 'Hot';
export type JerseyPattern = 'solid' | 'stripes' | 'sash';
export type SportType = 'Training' | 'Running' | 'Gym' | 'Outerwear';
export type SortKey = 'featured' | 'newest' | 'price-asc' | 'price-desc' | 'rating';

export const FREE_SHIPPING_AT = 75;
export const SHIPPING_FEE = 6.99;

export interface Category {
  slug: CategorySlug;
  name: string;
  eyebrow: string;
  blurb: string;
}

export interface Club {
  slug: string;
  name: string;
  short: string;
  primary: string;
  secondary: string;
  accent: string;
  pattern: JerseyPattern;
}

export interface ProductColor {
  name: string;
  hex: string;
}

export interface KitVisual {
  primary: string;
  secondary: string;
  accent: string;
  label: string;
  pattern: JerseyPattern;
}

export interface ProductReview {
  name: string;
  text: string;
  rating: number;
}

export interface Product {
  id: string;
  slug: string;
  name: string;
  price: number;
  compareAtPrice?: number;
  category: CategorySlug;
  club?: string;
  sportType?: SportType;
  gender: Gender;
  colors: ProductColor[];
  sizes: string[];
  image?: string;
  kit?: KitVisual;
  description: string;
  details: string[];
  rating: number;
  reviewCount: number;
  reviews?: ProductReview[];
  badge?: Badge;
  stock: number;
}

export interface CartLine {
  productId: string;
  size: string;
  color: string;
  quantity: number;
}

export interface CartDetail extends CartLine {
  product: Product;
  lineTotal: number;
}

export interface CustomerDetails {
  fullName: string;
  email: string;
  phone: string;
  address: string;
  city: string;
  country: string;
  postal: string;
}

export interface OrderItem {
  productId: string;
  slug: string;
  name: string;
  image?: string;
  kit?: KitVisual;
  category: CategorySlug;
  swatch: string;
  size: string;
  color: string;
  quantity: number;
  unitPrice: number;
  lineTotal: number;
}

export interface Order {
  id: string;
  createdAt: string;
  items: OrderItem[];
  customer: CustomerDetails;
  promo: string | null;
  subtotal: number;
  discount: number;
  shipping: number;
  total: number;
}

export interface VisualSource {
  name: string;
  image?: string;
  kit?: KitVisual;
  category?: CategorySlug;
  swatch?: string;
  colors?: ProductColor[];
}

export function roundMoney(value: number): number {
  return Math.round(value * 100) / 100;
}

export function percentOff(price: number, compareAt?: number): number | null {
  if (!compareAt || compareAt <= price) {
    return null;
  }
  return Math.round((1 - price / compareAt) * 100);
}

export function shippingFee(merchandise: number): number {
  if (merchandise <= 0 || merchandise >= FREE_SHIPPING_AT) {
    return 0;
  }
  return SHIPPING_FEE;
}

export function promoDiscount(subtotal: number, promo: string | null): number {
  if (promo === 'VELORA10') {
    return roundMoney(subtotal * 0.1);
  }
  if (promo === 'CLUB15') {
    return roundMoney(subtotal * 0.15);
  }
  return 0;
}

export function isPromoCode(value: string): value is 'VELORA10' | 'CLUB15' {
  return value === 'VELORA10' || value === 'CLUB15';
}

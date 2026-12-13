import {
  Badge,
  Category,
  CategorySlug,
  Club,
  Gender,
  KitVisual,
  Product,
  ProductColor,
  ProductReview,
  SportType,
  roundMoney,
} from '../app/models/store.models';
export interface CatalogPayload {
  categories: Category[];
  clubs: Club[];
  products: Product[];
}

const CATEGORIES: Category[] = [
  {
    slug: 'sport',
    name: 'Sport',
    eyebrow: 'Move',
    blurb: 'Training layers, gym shorts, and sport outerwear from live product catalogs.',
  },
  {
    slug: 'football',
    name: 'Football',
    eyebrow: 'Match day',
    blurb: 'Club t-shirts from published kit photos, including classic seasons.',
  },
  {
    slug: 'hoodies',
    name: 'Hoodies',
    eyebrow: 'Layer up',
    blurb: 'Hoodies and fleece from a live apparel catalog.',
  },
  {
    slug: 'jackets',
    name: 'Jackets',
    eyebrow: 'Outerwear',
    blurb: 'Jackets and puffers with the photos, prices, and descriptions from the source catalog.',
  },
  {
    slug: 't-shirts',
    name: 'T-Shirts',
    eyebrow: 'Everyday',
    blurb: 'T-shirts pulled from live product catalogs.',
  },
  {
    slug: 'shirts',
    name: 'Shirts',
    eyebrow: 'Pressed',
    blurb: 'Shirts with real product photos, prices, and descriptions.',
  },
  {
    slug: 'pants',
    name: 'Pants',
    eyebrow: 'Bottoms',
    blurb: 'Pants and sweatpants from the live catalog.',
  },
];

const CLUBS: Club[] = [
  { slug: 'real-madrid', name: 'Real Madrid', short: 'RMA', primary: '#f4f1ea', secondary: '#1a1714', accent: '#c4a15a', pattern: 'solid' },
  { slug: 'barcelona', name: 'Barcelona', short: 'BAR', primary: '#a50044', secondary: '#004d98', accent: '#edbb00', pattern: 'stripes' },
  { slug: 'man-city', name: 'Manchester City', short: 'MCI', primary: '#6cabdd', secondary: '#1c2c5b', accent: '#ffffff', pattern: 'solid' },
  { slug: 'liverpool', name: 'Liverpool', short: 'LIV', primary: '#c8102e', secondary: '#00a398', accent: '#f6eb61', pattern: 'solid' },
  { slug: 'man-united', name: 'Manchester United', short: 'MUN', primary: '#da291c', secondary: '#241f1c', accent: '#f6d76b', pattern: 'solid' },
  { slug: 'bayern', name: 'Bayern Munich', short: 'BAY', primary: '#dc052d', secondary: '#ffffff', accent: '#0066b3', pattern: 'solid' },
  { slug: 'psg', name: 'Paris Saint-Germain', short: 'PSG', primary: '#004170', secondary: '#da020e', accent: '#ffffff', pattern: 'solid' },
  { slug: 'juventus', name: 'Juventus', short: 'JUV', primary: '#1a1714', secondary: '#f4f4f4', accent: '#c0c0c0', pattern: 'stripes' },
  { slug: 'chelsea', name: 'Chelsea', short: 'CHE', primary: '#034694', secondary: '#d4a017', accent: '#ffffff', pattern: 'solid' },
  { slug: 'arsenal', name: 'Arsenal', short: 'ARS', primary: '#ef0107', secondary: '#ffffff', accent: '#063672', pattern: 'solid' },
  { slug: 'inter', name: 'Inter Milan', short: 'INT', primary: '#010e80', secondary: '#111111', accent: '#ffffff', pattern: 'stripes' },
  { slug: 'ac-milan', name: 'AC Milan', short: 'MIL', primary: '#111111', secondary: '#fb090b', accent: '#ffffff', pattern: 'stripes' },
];

const TEAM_IDS: Record<string, string> = {
  'real-madrid': '133738',
  barcelona: '133739',
  'man-city': '133613',
  liverpool: '133602',
  'man-united': '133612',
  bayern: '133664',
  psg: '133714',
  juventus: '133676',
  chelsea: '133610',
  arsenal: '133604',
  inter: '133681',
  'ac-milan': '133667',
};

const COLOR_HEX: Record<string, string> = {
  black: '#1a1714',
  white: '#f7f4ef',
  blue: '#2c4c7c',
  navy: '#1c2c5b',
  red: '#9c2f2f',
  green: '#3f6b4a',
  olive: '#6b6a3a',
  ocean: '#2f5d73',
  purple: '#6d4b86',
  violet: '#6d4b86',
  jam: '#7a3048',
  clay: '#c4a484',
  gray: '#8d8680',
  grey: '#8d8680',
  pink: '#d9a3ad',
  gold: '#c4a15a',
  brown: '#6b4a32',
  orange: '#c46a2f',
  yellow: '#d4b44a',
  beige: '#e4d5c3',
  cream: '#f3eadf',
};

const TOP_SIZES = ['XS', 'S', 'M', 'L', 'XL'];
const TTL_MS = 10 * 60 * 1000;

let cached: { at: number; payload: CatalogPayload } | null = null;
let pending: Promise<CatalogPayload> | null = null;

export function loadCatalog(): Promise<CatalogPayload> {
  if (cached && Date.now() - cached.at < TTL_MS) {
    return Promise.resolve(cached.payload);
  }
  if (!pending) {
    pending = buildCatalog()
      .then((payload) => {
        cached = { at: Date.now(), payload };
        const counts = Object.fromEntries(CATEGORIES.map((category) => [category.slug, 0]));
        for (const product of payload.products) {
          counts[product.category] += 1;
        }
        console.log(`Catalog ready (${payload.products.length})`, counts);
        return payload;
      })
      .finally(() => {
        pending = null;
      });
  }
  return pending;
}

async function buildCatalog(): Promise<CatalogPayload> {
  const [shopify, dummy, fake, kits] = await Promise.all([
    safe('shopify', loadShopify),
    safe('dummyjson', loadDummyJson),
    safe('fakestore', loadFakeStore),
    safe('sportsdb', loadKits),
  ]);
  const products = [...kits, ...shopify, ...dummy, ...fake];
  if (!products.length) {
    throw new Error('No products returned from upstream catalogs');
  }
  return { categories: CATEGORIES, clubs: CLUBS, products: dedupeSlugs(products) };
}

async function safe(name: string, load: () => Promise<Product[]>): Promise<Product[]> {
  try {
    return await load();
  } catch (error) {
    const message = error instanceof Error ? error.message : 'unknown error';
    console.warn(`Catalog source ${name} failed: ${message}`);
    return [];
  }
}

async function loadShopify(): Promise<Product[]> {
  const query = `{
    products(first: 50) {
      edges {
        node {
          title
          handle
          description
          featuredImage { url }
          options { name values }
          priceRange { minVariantPrice { amount } }
          compareAtPriceRange { minVariantPrice { amount } }
          variants(first: 50) {
            edges {
              node {
                availableForSale
                price { amount }
                image { url }
                selectedOptions { name value }
              }
            }
          }
        }
      }
    }
  }`;
  const response = await fetch('https://mock.shop/api', {
    method: 'POST',
    headers: { 'content-type': 'application/json', accept: 'application/json' },
    body: JSON.stringify({ query }),
    signal: AbortSignal.timeout(15000),
  });
  if (!response.ok) {
    throw new Error(`Shopify mock ${response.status}`);
  }
  const body = (await response.json()) as {
    data?: { products?: { edges?: { node: ShopifyNode }[] } };
  };
  const nodes = body.data?.products?.edges?.map((edge) => edge.node) ?? [];
  const products: Product[] = [];
  for (const node of nodes) {
    const classified = classify(node.title, node.description);
    const image = node.featuredImage?.url;
    if (!classified || !image) {
      continue;
    }
    const price = roundMoney(Number(node.priceRange.minVariantPrice.amount));
    const compareRaw = Number(node.compareAtPriceRange?.minVariantPrice.amount);
    const compareAt = compareRaw > price ? roundMoney(compareRaw) : undefined;
    products.push(
      ...colorways(node, {
        classified,
        image,
        price,
        compareAt,
      }),
    );
  }
  return products;
}

function colorways(
  node: ShopifyNode,
  base: { classified: { category: CategorySlug; sportType?: SportType }; image: string; price: number; compareAt?: number },
): Product[] {
  const colorOption = node.options.find((item) => /colou?r/i.test(item.name));
  const colors = colorOption?.values ?? [];
  const alreadyNamed = /\bin\s+[a-z]/i.test(node.title);
  if (colors.length < 2 || alreadyNamed) {
    const available = node.variants.edges.filter((edge) => edge.node.availableForSale).length;
    return [
      makeProduct({
        id: `shop-${node.handle}`,
        name: node.title,
        price: base.price,
        compareAtPrice: base.compareAt,
        category: base.classified.category,
        sportType: base.classified.sportType,
        gender: genderOf(node.title),
        colors: colorsFrom(node),
        sizes: sizesFrom(node, base.classified.category),
        image: base.image,
        description: plain(node.description) || node.title,
        rating: 0,
        reviewCount: 0,
        stock: node.variants.edges.length ? available : 8,
      }),
    ];
  }
  return colors.map((color) => {
    const variants = node.variants.edges
      .map((edge) => edge.node)
      .filter((variant) => variant.selectedOptions.some((option) => /colou?r/i.test(option.name) && option.value === color));
    const sizes = [
      ...new Set(
        variants
          .map((variant) => variant.selectedOptions.find((option) => option.name.toLowerCase() === 'size')?.value)
          .filter((size): size is string => !!size),
      ),
    ];
    const prices = variants.map((variant) => Number(variant.price?.amount)).filter((amount) => amount > 0);
    const variantImage = variants.find((variant) => variant.image?.url)?.image?.url || base.image;
    return makeProduct({
      id: `shop-${node.handle}-${slugify(color)}`,
      name: `${node.title} in ${color}`,
      price: prices.length ? roundMoney(Math.min(...prices)) : base.price,
      compareAtPrice: base.compareAt,
      category: base.classified.category,
      sportType: base.classified.sportType,
      gender: genderOf(node.title),
      colors: [{ name: color, hex: colorHex(color) }],
      sizes: sizes.length ? sizes : sizesFrom(node, base.classified.category),
      image: variantImage,
      description: plain(node.description) || node.title,
      rating: 0,
      reviewCount: 0,
      stock: variants.filter((variant) => variant.availableForSale).length,
    });
  });
}

interface ShopifyNode {
  title: string;
  handle: string;
  description: string;
  featuredImage?: { url: string } | null;
  options: { name: string; values: string[] }[];
  priceRange: { minVariantPrice: { amount: string } };
  compareAtPriceRange?: { minVariantPrice: { amount: string } };
  variants: {
    edges: {
      node: {
        availableForSale: boolean;
        price?: { amount: string };
        image?: { url: string } | null;
        selectedOptions: { name: string; value: string }[];
      };
    }[];
  };
}

async function loadDummyJson(): Promise<Product[]> {
  const body = (await fetchJson('https://dummyjson.com/products/category/mens-shirts')) as {
    products?: DummyProduct[];
  };
  const products: Product[] = [];
  for (const item of body.products ?? []) {
    const classified = classify(item.title, item.description);
    const image = item.images?.[0] || item.thumbnail;
    if (!classified || !image) {
      continue;
    }
    const price = roundMoney(item.price);
    const discount = Number(item.discountPercentage) || 0;
    const compareAt = discount > 0 ? roundMoney(price / (1 - discount / 100)) : undefined;
    const reviews = (item.reviews ?? []).slice(0, 4).map((review) => ({
      name: review.reviewerName,
      text: review.comment,
      rating: review.rating,
    }));
    products.push(
      makeProduct({
        id: `dj-${item.id}`,
        name: item.title,
        price,
        compareAtPrice: compareAt && compareAt > price ? compareAt : undefined,
        category: classified.category,
        sportType: classified.sportType,
        gender: genderOf(`${item.title} ${item.category}`),
        colors: inferColors(item.title),
        sizes: classified.category === 'pants' ? ['S', 'M', 'L', 'XL'] : TOP_SIZES,
        image,
        description: plain(item.description),
        rating: roundMoney(item.rating),
        reviewCount: reviews.length || 0,
        reviews,
        stock: item.stock,
        badge: compareAt && compareAt > price ? 'Sale' : undefined,
      }),
    );
  }
  return products;
}

interface DummyProduct {
  id: number;
  title: string;
  description: string;
  category: string;
  price: number;
  discountPercentage?: number;
  rating: number;
  stock: number;
  thumbnail?: string;
  images?: string[];
  reviews?: { rating: number; comment: string; reviewerName: string }[];
}

async function loadFakeStore(): Promise<Product[]> {
  const lists = await Promise.all([
    fetchJson("https://fakestoreapi.com/products/category/men's%20clothing"),
    fetchJson("https://fakestoreapi.com/products/category/women's%20clothing"),
  ]);
  const products: Product[] = [];
  for (const list of lists) {
    for (const item of list as FakeProduct[]) {
      if (/backpack|bag|laptop/i.test(item.title)) {
        continue;
      }
      const classified = classify(item.title, item.description);
      if (!classified || !item.image) {
        continue;
      }
      products.push(
        makeProduct({
          id: `fs-${item.id}`,
          name: item.title.trim(),
          price: roundMoney(item.price),
          category: classified.category,
          sportType: classified.sportType,
          gender: genderOf(item.title),
          colors: inferColors(item.title),
          sizes: classified.category === 'pants' ? ['S', 'M', 'L', 'XL'] : TOP_SIZES,
          image: item.image,
          description: plain(item.description),
          rating: roundMoney(item.rating?.rate ?? 0),
          reviewCount: item.rating?.count ?? 0,
          stock: 12,
        }),
      );
    }
  }
  return products;
}

interface FakeProduct {
  id: number;
  title: string;
  price: number;
  description: string;
  image: string;
  rating?: { rate: number; count: number };
}

const EQUIPMENT_PAGES: Record<string, string> = {
  'real-madrid': '133738-real-madrid-equipment',
  barcelona: '133739-barcelona-equipment',
  'man-city': '133613-manchester-city-equipment',
  liverpool: '133602-liverpool-equipment',
  'man-united': '133612-manchester-united-equipment',
  bayern: '133664-bayern-munich-equipment',
  psg: '133714-paris-saint-germain-equipment',
  juventus: '133676-juventus-equipment',
  chelsea: '133610-chelsea-equipment',
  arsenal: '133604-arsenal-equipment',
  inter: '133681-inter-milan-equipment',
  'ac-milan': '133667-ac-milan-equipment',
};

const SHIRT_LABELS: Record<string, '1st' | '2nd' | '3rd'> = {
  '1st Kit': '1st',
  'Away Kit': '2nd',
  '2nd Kit': '2nd',
  '3rd Kit': '3rd',
};

interface ArchiveShirt {
  season: string;
  type: '1st' | '2nd' | '3rd';
  image: string;
}

async function loadKits(): Promise<Product[]> {
  const products: Product[] = [];
  for (const club of CLUBS) {
    const shirts = await archiveShirts(club.slug);
    const chosen = shirts.length ? chooseShirts(shirts) : [fallbackShirt(club.slug)];
    for (const shirt of chosen) {
      products.push(shirtProduct(club, shirt));
    }
    await delay(200);
  }
  return products;
}

async function archiveShirts(slug: string): Promise<ArchiveShirt[]> {
  const page = EQUIPMENT_PAGES[slug];
  if (!page) {
    return [];
  }
  try {
    const response = await fetch(`https://www.thesportsdb.com/equipment/${page}`, {
      headers: { accept: 'text/html', 'user-agent': 'VELORA-catalog/1.0' },
      signal: AbortSignal.timeout(15000),
    });
    if (!response.ok) {
      throw new Error(String(response.status));
    }
    return parseArchive(await response.text());
  } catch (error) {
    const message = error instanceof Error ? error.message : 'unknown error';
    console.warn(`Kit archive failed for ${slug}: ${message}`);
    return [];
  }
}

function parseArchive(html: string): ArchiveShirt[] {
  const shirts: ArchiveShirt[] = [];
  const seen = new Set<string>();
  for (const block of html.split('<h2>').slice(1)) {
    const season = block.slice(0, 9);
    if (!/^\d{4}-\d{4}$/.test(season)) {
      continue;
    }
    const cards = block.matchAll(
      />(1st Kit|Away Kit|2nd Kit|3rd Kit)<br><a href='(https:\/\/r2\.thesportsdb\.com\/images\/media\/team\/equipment\/[^']+\.png)'/g,
    );
    for (const card of cards) {
      const type = SHIRT_LABELS[card[1]];
      const image = card[2];
      if (!type || seen.has(image)) {
        continue;
      }
      seen.add(image);
      shirts.push({ season, type, image });
    }
  }
  return shirts;
}

function chooseShirts(shirts: ArchiveShirt[]): ArchiveShirt[] {
  const bySeason = new Map<string, ArchiveShirt[]>();
  for (const shirt of shirts) {
    const list = bySeason.get(shirt.season) ?? [];
    list.push(shirt);
    bySeason.set(shirt.season, list);
  }
  const seasons = [...bySeason.keys()].sort();
  const classic = seasons.filter((season) => Number(season.slice(0, 4)) < 2019);
  const pool = classic.length ? classic : seasons;
  const picked: string[] = [];
  const count = Math.min(4, pool.length);
  for (let index = 0; index < count; index += 1) {
    const at = count === 1 ? 0 : Math.round((index * (pool.length - 1)) / (count - 1));
    const season = pool[at];
    if (season && !picked.includes(season)) {
      picked.push(season);
    }
  }
  const newest = seasons.at(-1);
  if (newest && !picked.includes(newest)) {
    picked.push(newest);
  }
  return picked.sort().flatMap((season) => bySeason.get(season) ?? []);
}

function fallbackShirt(slug: string): ArchiveShirt {
  const id = TEAM_IDS[slug];
  return {
    season: '2019-2020',
    type: '1st',
    image: `https://r2.thesportsdb.com/images/media/team/equipment/2019-${id}-Jersey.png`,
  };
}

function shirtProduct(club: Club, shirt: ArchiveShirt): Product {
  const label = kitLabel(shirt.type);
  const year = Number(shirt.season.slice(0, 4));
  const price = year < 2019 ? (year < 2000 ? 69.99 : label === 'Home' ? 79.99 : 74.99) : label === 'Home' ? 89.99 : 84.99;
  return makeProduct({
    id: `shirt-${club.slug}-${shirt.season}-${shirt.type}`,
    name: `${club.name} ${shirt.season} ${label} T-Shirt`,
    price,
    category: 'football',
    club: club.slug,
    gender: 'Unisex',
    colors: [{ name: label, hex: label === 'Away' ? club.secondary : club.primary }],
    sizes: TOP_SIZES,
    image: shirt.image,
    kit: {
      primary: club.primary,
      secondary: club.secondary,
      accent: club.accent,
      label: club.short,
      pattern: club.pattern,
    },
    description: `${label} t-shirt from the ${club.name} ${shirt.season} season. The photo is the shirt published for that season.`,
    rating: 0,
    reviewCount: 0,
    stock: 16,
  });
}

function kitLabel(type: string | undefined): string {
  if (type === '1st') return 'Home';
  if (type === '2nd') return 'Away';
  if (type === '3rd') return 'Third';
  return type || 'Kit';
}

function classify(title: string, description = ''): { category: CategorySlug; sportType?: SportType } | null {
  const fromTitle = matchGarment(title);
  if (fromTitle) {
    return fromTitle;
  }
  if (/backpack|laptop|bag|sneaker|shoe|sunglass|beanie|watch/i.test(description)) {
    return null;
  }
  return matchGarment(description);
}

function matchGarment(value: string): { category: CategorySlug; sportType?: SportType } | null {
  const name = value.toLowerCase();
  if (/dress|gown|frock|sneaker|shoe\b|slides|sunglass|beanie|backpack|frontpack|watch|bracelet/.test(name)) {
    return null;
  }
  if (name.includes('hoodie')) {
    return { category: 'hoodies' };
  }
  if (/jacket|puffer|coat|windbreaker|bomber/.test(name)) {
    if (/snow|rain|climb|run/.test(name)) {
      return { category: 'sport', sportType: 'Outerwear' };
    }
    return { category: 'jackets' };
  }
  if (/sweatpant|\bjeans?\b|trouser|chino|cargo|\bpants?\b/.test(name)) {
    return { category: 'pants' };
  }
  if (/\bleggings?\b/.test(name)) {
    return { category: 'sport', sportType: 'Gym' };
  }
  if (/\bshorts\b/.test(name) && !name.includes('sleeve')) {
    return { category: 'sport', sportType: 'Gym' };
  }
  if (/crewneck|half zip|workout|moisture|training top/.test(name)) {
    return { category: 'sport', sportType: /half zip|outer/.test(name) ? 'Outerwear' : 'Training' };
  }
  if (/t-?\s?shirt|\btee\b/.test(name)) {
    if (/sport|running|gym|moisture|workout/.test(name)) {
      return { category: 'sport', sportType: 'Training' };
    }
    return { category: 't-shirts' };
  }
  if (/\bshirts?\b/.test(name)) {
    return { category: 'shirts' };
  }
  return null;
}

function genderOf(value: string): Gender {
  const name = value.toLowerCase();
  const women = /\bwomen|\bwoman|\bgirl|\bladies/.test(name);
  const men = /\bmen\b|\bmens\b|\bman\b|\bboy/.test(name);
  if (women && !men) return 'Women';
  if (men && !women) return 'Men';
  return 'Unisex';
}

function colorsFrom(node: ShopifyNode): ProductColor[] {
  const option = node.options.find((item) => /colou?r/i.test(item.name));
  if (option?.values.length) {
    return option.values.map((name) => ({ name, hex: colorHex(name) }));
  }
  return inferColors(node.title);
}

function sizesFrom(node: ShopifyNode, category: CategorySlug): string[] {
  const option = node.options.find((item) => item.name.toLowerCase() === 'size');
  if (option?.values.length) {
    return option.values;
  }
  return category === 'pants' ? ['S', 'M', 'L', 'XL'] : TOP_SIZES;
}

function inferColors(title: string): ProductColor[] {
  const name = title.toLowerCase();
  for (const [label, hex] of Object.entries(COLOR_HEX)) {
    if (name.includes(label)) {
      return [{ name: label[0]!.toUpperCase() + label.slice(1), hex }];
    }
  }
  return [{ name: 'As shown', hex: '#cfc6ba' }];
}

function colorHex(name: string): string {
  return COLOR_HEX[name.toLowerCase()] ?? '#cfc6ba';
}

function makeProduct(seed: {
  id: string;
  name: string;
  price: number;
  compareAtPrice?: number;
  category: CategorySlug;
  club?: string;
  sportType?: SportType;
  gender: Gender;
  colors: ProductColor[];
  sizes: string[];
  image: string;
  kit?: KitVisual;
  description: string;
  rating: number;
  reviewCount: number;
  reviews?: ProductReview[];
  stock: number;
  badge?: Badge;
}): Product {
  const description = seed.description.trim();
  return {
    id: seed.id,
    slug: slugify(seed.name),
    name: seed.name.trim(),
    price: seed.price,
    compareAtPrice: seed.compareAtPrice,
    category: seed.category,
    club: seed.club,
    sportType: seed.sportType,
    gender: seed.gender,
    colors: seed.colors,
    sizes: seed.sizes,
    image: seed.image,
    kit: seed.kit,
    description,
    details: detailLines(description),
    rating: seed.rating,
    reviewCount: seed.reviewCount,
    reviews: seed.reviews ?? [],
    badge: seed.badge,
    stock: Math.max(0, seed.stock),
  };
}

function detailLines(description: string): string[] {
  const parts = description
    .split(/(?<=[.!?])\s+/)
    .map((part) => part.trim())
    .filter((part) => part.length > 24);
  if (parts.length < 2) {
    return [];
  }
  return parts.slice(0, 4);
}

function dedupeSlugs(products: Product[]): Product[] {
  const used = new Set<string>();
  return products.map((product) => {
    let slug = product.slug || product.id;
    let suffix = 2;
    while (used.has(slug)) {
      slug = `${product.slug}-${suffix}`;
      suffix += 1;
    }
    used.add(slug);
    return slug === product.slug ? product : { ...product, slug };
  });
}

function slugify(value: string): string {
  return value
    .toLowerCase()
    .normalize('NFKD')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '')
    .slice(0, 80);
}

function plain(value: string): string {
  return value.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim();
}

async function fetchJson(url: string): Promise<unknown> {
  const response = await fetch(url, {
    headers: { accept: 'application/json', 'user-agent': 'VELORA-catalog/1.0' },
    signal: AbortSignal.timeout(15000),
  });
  if (!response.ok) {
    throw new Error(`${response.status} for ${url}`);
  }
  const text = await response.text();
  if (!text.trim().startsWith('{') && !text.trim().startsWith('[')) {
    throw new Error(`Non-JSON response for ${url}`);
  }
  return JSON.parse(text) as unknown;
}

function delay(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

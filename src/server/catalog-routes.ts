import type { Express, Request, Response } from 'express';
import { homeView, productBySlug, queryProducts, type CatalogPayload, type ProductQuery } from '../app/catalog-query';
import { loadCatalog } from './live-catalog';

export function mountCatalogRoutes(app: Express): void {
  app.get('/api/home', (req, res) => send(res, (catalog) => homeView(catalog), req));
  app.get('/api/categories', (req, res) => send(res, (catalog) => catalog.categories, req));
  app.get('/api/clubs', (req, res) => send(res, (catalog) => homeView(catalog).clubs, req));
  app.get('/api/products', (req, res) => send(res, (catalog) => queryProducts(catalog.products, readQuery(req)), req));
  app.get('/api/products/:slug', async (req, res) => {
    try {
      const product = productBySlug((await loadCatalog()).products, req.params['slug'] ?? '');
      if (!product) {
        res.status(404).json({ message: 'Product not found' });
        return;
      }
      json(res, product);
    } catch (error) {
      fail(res, error);
    }
  });
  app.get('/api/catalog', (req, res) => send(res, (catalog) => catalog, req));
}

async function send(res: Response, pick: (catalog: CatalogPayload) => unknown, _req: Request): Promise<void> {
  try {
    json(res, pick(await loadCatalog()));
  } catch (error) {
    fail(res, error);
  }
}

function json(res: Response, body: unknown): void {
  res.setHeader('Cache-Control', 'public, max-age=60');
  res.json(body);
}

function fail(res: Response, error: unknown): void {
  const message = error instanceof Error ? error.message : 'Catalog is unavailable';
  console.warn(message);
  res.status(502).json({ message: 'Catalog is unavailable' });
}

function readQuery(req: Request): ProductQuery {
  const limit = Number(one(req.query['limit']));
  const offset = Number(one(req.query['offset']));
  return {
    category: one(req.query['category']),
    club: one(req.query['club']),
    q: one(req.query['q']),
    badge: one(req.query['badge']),
    sale: one(req.query['sale']) === '1' || one(req.query['sale']) === 'true',
    limit: Number.isFinite(limit) ? limit : undefined,
    offset: Number.isFinite(offset) ? offset : undefined,
  };
}

function one(value: unknown): string | undefined {
  const raw = Array.isArray(value) ? value[0] : value;
  return typeof raw === 'string' && raw.trim() ? raw.trim() : undefined;
}

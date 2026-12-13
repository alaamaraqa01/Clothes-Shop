import { HttpEvent, HttpHandler, HttpInterceptor, HttpRequest, HttpResponse } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable, from } from 'rxjs';
import { map } from 'rxjs/operators';
import { homeView, productBySlug, queryProducts, type ProductQuery } from './catalog-query';
import { loadCatalog } from '../server/live-catalog';

@Injectable()
export class CatalogServerInterceptor implements HttpInterceptor {
  intercept(req: HttpRequest<unknown>, next: HttpHandler): Observable<HttpEvent<unknown>> {
    let url: URL;
    try {
      url = new URL(req.url, 'http://localhost');
    } catch {
      return next.handle(req);
    }
    const path = url.pathname;
    if (!isCatalogApi(path)) {
      return next.handle(req);
    }
    const slug = path.startsWith('/api/products/') ? decodeURIComponent(path.slice('/api/products/'.length)) : '';
    return from(loadCatalog()).pipe(
      map((catalog) => {
        if (slug) {
          const product = productBySlug(catalog.products, slug);
          return new HttpResponse({ status: product ? 200 : 404, body: product ?? { message: 'Product not found' } });
        }
        const body =
          path === '/api/home'
            ? homeView(catalog)
            : path === '/api/categories'
              ? catalog.categories
              : path === '/api/clubs'
                ? homeView(catalog).clubs
                : path === '/api/products'
                  ? queryProducts(catalog.products, readQuery(url))
                  : catalog;
        return new HttpResponse({ status: 200, body });
      }),
    );
  }
}

function isCatalogApi(path: string): boolean {
  return path === '/api/catalog' || path === '/api/home' || path === '/api/categories' || path === '/api/clubs' || path === '/api/products' || path.startsWith('/api/products/');
}

function readQuery(url: URL): ProductQuery {
  const limit = Number(url.searchParams.get('limit'));
  const offset = Number(url.searchParams.get('offset'));
  const sale = url.searchParams.get('sale');
  return {
    category: url.searchParams.get('category') ?? undefined,
    club: url.searchParams.get('club') ?? undefined,
    q: url.searchParams.get('q') ?? undefined,
    badge: url.searchParams.get('badge') ?? undefined,
    sale: sale === '1' || sale === 'true',
    limit: Number.isFinite(limit) && url.searchParams.has('limit') ? limit : undefined,
    offset: Number.isFinite(offset) && url.searchParams.has('offset') ? offset : undefined,
  };
}

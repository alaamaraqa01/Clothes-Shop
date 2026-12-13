import { Routes } from '@angular/router';

export const routes: Routes = [
  {
    path: '',
    loadComponent: () => import('./pages/home/home').then((module) => module.HomePage),
  },
  {
    path: 'c/:category',
    loadComponent: () => import('./pages/category/category').then((module) => module.CategoryPage),
  },
  {
    path: 'c/:category/:club',
    loadComponent: () => import('./pages/category/category').then((module) => module.CategoryPage),
  },
  {
    path: 'product/:slug',
    loadComponent: () => import('./pages/product/product').then((module) => module.ProductPage),
  },
  {
    path: 'cart',
    loadComponent: () => import('./pages/cart/cart').then((module) => module.CartPage),
  },
  {
    path: 'checkout',
    loadComponent: () => import('./pages/checkout/checkout').then((module) => module.CheckoutPage),
  },
  {
    path: 'order/:id',
    loadComponent: () => import('./pages/order/order').then((module) => module.OrderPage),
  },
  {
    path: 'search',
    loadComponent: () => import('./pages/search/search').then((module) => module.SearchPage),
  },
  {
    path: 'wishlist',
    loadComponent: () => import('./pages/wishlist/wishlist').then((module) => module.WishlistPage),
  },
  {
    path: 'help',
    loadComponent: () => import('./pages/help/help').then((module) => module.HelpPage),
  },
  {
    path: '**',
    loadComponent: () => import('./pages/not-found/not-found').then((module) => module.NotFoundPage),
  },
];

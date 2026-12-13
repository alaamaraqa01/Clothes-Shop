import { isPlatformBrowser } from '@angular/common';
import { Component, PLATFORM_ID, afterNextRender, effect, inject } from '@angular/core';
import { NavigationEnd, Router, RouterOutlet } from '@angular/router';
import { filter } from 'rxjs';
import { CartDrawer } from './components/cart-drawer/cart-drawer';
import { Footer } from './components/footer/footer';
import { Header } from './components/header/header';
import { ToastHost } from './components/toast/toast';
import { UiService } from './services/ui.service';

@Component({
  selector: 'app-root',
  imports: [RouterOutlet, Header, Footer, CartDrawer, ToastHost],
  templateUrl: './app.html',
  styleUrl: './app.css',
})
export class App {
  private readonly ui = inject(UiService);
  private readonly platformId = inject(PLATFORM_ID);

  constructor() {
    const router = inject(Router);
    router.events.pipe(filter((event) => event instanceof NavigationEnd)).subscribe(() => {
      this.ui.closeAll();
    });

    effect(() => {
      const locked = this.ui.cartOpen() || this.ui.navOpen() || this.ui.filtersOpen();
      if (!isPlatformBrowser(this.platformId)) {
        return;
      }
      document.body.style.overflow = locked ? 'hidden' : '';
    });

    afterNextRender(() => {
      document.addEventListener('keydown', (event) => {
        if (event.key === 'Escape') {
          this.ui.closeAll();
        }
      });
    });
  }
}

import { Component, computed, effect, inject, signal, untracked } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { Title } from '@angular/platform-browser';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { ProductCard } from '../../components/product-card/product-card';
import { ProductVisual } from '../../components/product-visual/product-visual';
import { Stars } from '../../components/stars/stars';
import { Product, percentOff } from '../../models/store.models';
import { MoneyPipe } from '../../pipes/money.pipe';
import { CartService } from '../../services/cart.service';
import { CatalogService } from '../../services/catalog.service';
import { RecentService } from '../../services/recent.service';
import { ToastService } from '../../services/toast.service';
import { UiService } from '../../services/ui.service';
import { WishlistService } from '../../services/wishlist.service';
import { NotFoundPage } from '../not-found/not-found';

@Component({
  selector: 'app-product',
  imports: [RouterLink, MoneyPipe, ProductVisual, Stars, ProductCard, NotFoundPage],
  templateUrl: './product.html',
})
export class ProductPage {
  private readonly route = inject(ActivatedRoute);
  private readonly title = inject(Title);
  protected readonly catalog = inject(CatalogService);
  private readonly cart = inject(CartService);
  private readonly wishlist = inject(WishlistService);
  private readonly recent = inject(RecentService);
  private readonly toast = inject(ToastService);
  private readonly ui = inject(UiService);
  private readonly paramMap = toSignal(this.route.paramMap, { initialValue: this.route.snapshot.paramMap });

  protected readonly size = signal<string | null>(null);
  protected readonly color = signal('');
  protected readonly quantity = signal(1);
  protected readonly sizeError = signal(false);

  protected readonly product = computed(() => this.catalog.getBySlug(this.paramMap().get('slug')));
  protected readonly categoryName = computed(() => this.catalog.category(this.product()?.category)?.name ?? '');
  protected readonly clubName = computed(() => this.catalog.club(this.product()?.club)?.name ?? '');
  protected readonly sale = computed(() => {
    const product = this.product();
    return product ? percentOff(product.price, product.compareAtPrice) : null;
  });
  protected readonly selectedColor = computed(
    () => this.product()?.colors.find((item) => item.name === this.color()) ?? this.product()?.colors[0],
  );
  protected readonly saved = computed(() => {
    const product = this.product();
    return product ? this.wishlist.ids().includes(product.id) : false;
  });
  protected readonly related = computed(() => {
    const product = this.product();
    return product ? this.catalog.related(product) : [];
  });
  protected readonly recentlyViewed = computed(() =>
    this.recent
      .slugs()
      .filter((slug) => slug !== this.product()?.slug)
      .map((slug) => this.catalog.getBySlug(slug))
      .filter((item): item is Product => !!item)
      .slice(0, 4),
  );

  protected readonly topGuide = [
    { size: 'XS', chest: '84 cm', length: '66 cm' },
    { size: 'S', chest: '88 cm', length: '68 cm' },
    { size: 'M', chest: '96 cm', length: '71 cm' },
    { size: 'L', chest: '104 cm', length: '74 cm' },
    { size: 'XL', chest: '112 cm', length: '76 cm' },
    { size: 'XXL', chest: '120 cm', length: '78 cm' },
  ];
  protected readonly pantGuide = [
    { size: '26', waist: '66 cm', hip: '90 cm' },
    { size: '28', waist: '71 cm', hip: '95 cm' },
    { size: '30', waist: '76 cm', hip: '100 cm' },
    { size: '32', waist: '81 cm', hip: '105 cm' },
    { size: '34', waist: '86 cm', hip: '110 cm' },
    { size: '36', waist: '91 cm', hip: '115 cm' },
  ];

  constructor() {
    effect(() => {
      const product = this.product();
      untracked(() => {
        this.size.set(null);
        this.quantity.set(1);
        this.sizeError.set(false);
        this.color.set(product?.colors[0]?.name ?? '');
      });
    });

    effect(() => {
      const slug = this.product()?.slug;
      if (!slug || !this.recent.ready()) {
        return;
      }
      untracked(() => this.recent.remember(slug));
    });

    effect(() => {
      if (this.catalog.loading()) {
        return;
      }
      const product = this.product();
      this.title.setTitle(product ? `${product.name} · VELORA` : 'Not found · VELORA');
    });
  }

  protected chooseSize(size: string): void {
    this.size.set(size);
    this.sizeError.set(false);
  }

  protected changeQty(delta: number): void {
    const product = this.product();
    if (!product || product.stock === 0) {
      return;
    }
    this.quantity.update((value) => Math.min(product.stock, Math.max(1, value + delta)));
  }

  protected addToCart(): void {
    const product = this.product();
    const size = this.size();
    if (!product) {
      return;
    }
    if (!size) {
      this.sizeError.set(true);
      this.toast.show('Select a size first.');
      return;
    }
    const result = this.cart.add(product.id, size, this.color(), this.quantity());
    if (!result.ok) {
      this.toast.show(result.reason);
      return;
    }
    this.ui.openCart();
  }

  protected toggleSaved(): void {
    const product = this.product();
    if (!product) {
      return;
    }
    const saved = this.wishlist.toggle(product.id);
    this.toast.show(saved ? 'Saved to wishlist' : 'Removed from wishlist');
  }

  protected openGuide(dialog: HTMLDialogElement): void {
    dialog.showModal();
  }
}

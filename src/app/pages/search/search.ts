import { Component, computed, inject } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { Title } from '@angular/platform-browser';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { ProductCard } from '../../components/product-card/product-card';
import { CatalogService } from '../../services/catalog.service';

@Component({
  selector: 'app-search',
  imports: [RouterLink, ProductCard],
  templateUrl: './search.html',
})
export class SearchPage {
  private readonly route = inject(ActivatedRoute);
  private readonly catalog = inject(CatalogService);
  private readonly title = inject(Title);
  private readonly queryMap = toSignal(this.route.queryParamMap, {
    initialValue: this.route.snapshot.queryParamMap,
  });

  protected readonly popular = ['Real Madrid', 'Barcelona', 'Hoodie', 'Jacket', 'Running', 'Linen', 'Pants'];
  protected readonly query = computed(() => this.queryMap().get('q')?.trim() ?? '');
  protected readonly results = computed(() => this.catalog.search(this.query()));

  constructor() {
    this.title.setTitle('Search · VELORA');
  }
}

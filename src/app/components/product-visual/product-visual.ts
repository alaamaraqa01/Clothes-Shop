import { Component, computed, effect, input, signal, untracked } from '@angular/core';
import { VisualSource } from '../../models/store.models';
import { Garment } from '../garment/garment';
import { Jersey } from '../jersey/jersey';

@Component({
  selector: 'app-product-visual',
  imports: [Jersey, Garment],
  host: { class: 'block h-full w-full overflow-hidden bg-sand' },
  templateUrl: './product-visual.html',
})
export class ProductVisual {
  readonly source = input.required<VisualSource>();
  readonly tint = input<string>();
  readonly failed = signal(false);

  protected readonly showPhoto = computed(() => !!this.source().image && !this.failed());
  protected readonly fill = computed(
    () => this.tint() || this.source().colors?.[0]?.hex || this.source().swatch || '#cfc6ba',
  );

  constructor() {
    effect(() => {
      this.source();
      untracked(() => this.failed.set(false));
    });
  }
}

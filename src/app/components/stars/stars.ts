import { Component, computed, input } from '@angular/core';

@Component({
  selector: 'app-stars',
  templateUrl: './stars.html',
})
export class Stars {
  readonly rating = input(0);
  protected readonly glyphs = computed(() => {
    const full = Math.max(0, Math.min(5, Math.round(this.rating())));
    return `${'★'.repeat(full)}${'☆'.repeat(5 - full)}`;
  });
}

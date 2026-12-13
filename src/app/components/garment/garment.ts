import { Component, input } from '@angular/core';
import { CategorySlug } from '../../models/store.models';

@Component({
  selector: 'app-garment',
  host: { class: 'block h-full w-full' },
  templateUrl: './garment.html',
})
export class Garment {
  readonly category = input<CategorySlug>('t-shirts');
  readonly fill = input('#1a1714');
  readonly label = input('Clothing');
}

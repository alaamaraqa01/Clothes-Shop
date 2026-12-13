import { Component, input } from '@angular/core';
import { JerseyPattern } from '../../models/store.models';

@Component({
  selector: 'app-jersey',
  host: { class: 'block h-full w-full' },
  templateUrl: './jersey.html',
})
export class Jersey {
  readonly primary = input('#f7f4ef');
  readonly secondary = input('#1a1714');
  readonly accent = input('#c4a15a');
  readonly label = input('FC');
  readonly pattern = input<JerseyPattern>('solid');
}

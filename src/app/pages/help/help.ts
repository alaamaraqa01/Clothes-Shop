import { Component, inject } from '@angular/core';
import { Title } from '@angular/platform-browser';
import { RouterLink } from '@angular/router';

@Component({
  selector: 'app-help',
  imports: [RouterLink],
  templateUrl: './help.html',
})
export class HelpPage {
  protected readonly tops = [
    { size: 'XS', chest: '84 cm', length: '66 cm' },
    { size: 'S', chest: '88 cm', length: '68 cm' },
    { size: 'M', chest: '96 cm', length: '71 cm' },
    { size: 'L', chest: '104 cm', length: '74 cm' },
    { size: 'XL', chest: '112 cm', length: '76 cm' },
    { size: 'XXL', chest: '120 cm', length: '78 cm' },
  ];
  protected readonly pants = [
    { size: '26', waist: '66 cm', hip: '90 cm' },
    { size: '28', waist: '71 cm', hip: '95 cm' },
    { size: '30', waist: '76 cm', hip: '100 cm' },
    { size: '32', waist: '81 cm', hip: '105 cm' },
    { size: '34', waist: '86 cm', hip: '110 cm' },
    { size: '36', waist: '91 cm', hip: '115 cm' },
  ];

  constructor() {
    inject(Title).setTitle('Help · VELORA');
  }
}

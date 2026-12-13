import { Component, computed, inject, input } from '@angular/core';
import { FREE_SHIPPING_AT } from '../../models/store.models';
import { MoneyPipe } from '../../pipes/money.pipe';
import { CartService } from '../../services/cart.service';

@Component({
  selector: 'app-shipping-meter',
  imports: [MoneyPipe],
  templateUrl: './shipping-meter.html',
})
export class ShippingMeter {
  readonly amount = input<number>();
  private readonly cart = inject(CartService);
  private readonly basis = computed(() => this.amount() ?? this.cart.subtotal());
  protected readonly remaining = computed(() => Math.max(0, Math.round((FREE_SHIPPING_AT - this.basis()) * 100) / 100));
  protected readonly progress = computed(() => Math.min(100, (this.basis() / FREE_SHIPPING_AT) * 100));
}

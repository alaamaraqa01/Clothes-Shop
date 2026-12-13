import { Component, computed, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { shippingFee } from '../../models/store.models';
import { MoneyPipe } from '../../pipes/money.pipe';
import { CartService } from '../../services/cart.service';
import { UiService } from '../../services/ui.service';
import { CartLineItem } from '../cart-line/cart-line';
import { ShippingMeter } from '../shipping-meter/shipping-meter';

@Component({
  selector: 'app-cart-drawer',
  imports: [RouterLink, MoneyPipe, CartLineItem, ShippingMeter],
  templateUrl: './cart-drawer.html',
})
export class CartDrawer {
  protected readonly ui = inject(UiService);
  protected readonly cart = inject(CartService);
  protected readonly shipping = computed(() => shippingFee(this.cart.subtotal()));
}

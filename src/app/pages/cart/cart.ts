import { Component, computed, inject } from '@angular/core';
import { Title } from '@angular/platform-browser';
import { RouterLink } from '@angular/router';
import { CartLineItem } from '../../components/cart-line/cart-line';
import { ShippingMeter } from '../../components/shipping-meter/shipping-meter';
import { shippingFee } from '../../models/store.models';
import { MoneyPipe } from '../../pipes/money.pipe';
import { CartService } from '../../services/cart.service';

@Component({
  selector: 'app-cart',
  imports: [RouterLink, MoneyPipe, CartLineItem, ShippingMeter],
  templateUrl: './cart.html',
})
export class CartPage {
  protected readonly cart = inject(CartService);
  protected readonly shipping = computed(() => shippingFee(this.cart.subtotal()));
  protected readonly total = computed(() => Math.round((this.cart.subtotal() + this.shipping()) * 100) / 100);

  constructor() {
    inject(Title).setTitle('Cart · VELORA');
  }
}

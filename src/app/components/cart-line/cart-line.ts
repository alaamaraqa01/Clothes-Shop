import { Component, inject, input } from '@angular/core';
import { RouterLink } from '@angular/router';
import { CartDetail } from '../../models/store.models';
import { MoneyPipe } from '../../pipes/money.pipe';
import { CartService } from '../../services/cart.service';
import { ProductVisual } from '../product-visual/product-visual';

@Component({
  selector: 'app-cart-line',
  imports: [RouterLink, MoneyPipe, ProductVisual],
  templateUrl: './cart-line.html',
})
export class CartLineItem {
  readonly line = input.required<CartDetail>();
  private readonly cart = inject(CartService);

  protected change(delta: number): void {
    this.cart.updateQuantity(this.line(), this.line().quantity + delta);
  }

  protected remove(): void {
    this.cart.remove(this.line());
  }
}

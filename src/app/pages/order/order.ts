import { DatePipe } from '@angular/common';
import { Component, computed, inject } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { Title } from '@angular/platform-browser';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { ProductVisual } from '../../components/product-visual/product-visual';
import { MoneyPipe } from '../../pipes/money.pipe';
import { OrderService } from '../../services/order.service';

@Component({
  selector: 'app-order',
  imports: [DatePipe, RouterLink, MoneyPipe, ProductVisual],
  templateUrl: './order.html',
})
export class OrderPage {
  private readonly route = inject(ActivatedRoute);
  protected readonly orders = inject(OrderService);
  private readonly paramMap = toSignal(this.route.paramMap, { initialValue: this.route.snapshot.paramMap });
  protected readonly order = computed(() => this.orders.get(this.paramMap().get('id')));

  constructor() {
    inject(Title).setTitle('Order · VELORA');
  }
}

import { Component, computed, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Title } from '@angular/platform-browser';
import { Router, RouterLink } from '@angular/router';
import { ShippingMeter } from '../../components/shipping-meter/shipping-meter';
import {
  CustomerDetails,
  isPromoCode,
  promoDiscount,
  roundMoney,
  shippingFee,
} from '../../models/store.models';
import { MoneyPipe } from '../../pipes/money.pipe';
import { CartService } from '../../services/cart.service';
import { OrderService } from '../../services/order.service';

@Component({
  selector: 'app-checkout',
  imports: [ReactiveFormsModule, RouterLink, MoneyPipe, ShippingMeter],
  templateUrl: './checkout.html',
})
export class CheckoutPage {
  private readonly router = inject(Router);
  private readonly orders = inject(OrderService);
  protected readonly cart = inject(CartService);
  protected readonly submitted = signal(false);
  protected readonly cardError = signal('');
  protected readonly promoInput = signal('');
  protected readonly promo = signal<string | null>(null);
  protected readonly promoError = signal('');
  protected readonly countries = [
    'France',
    'Germany',
    'Italy',
    'Jordan',
    'Netherlands',
    'Saudi Arabia',
    'Spain',
    'United Arab Emirates',
    'United Kingdom',
    'United States',
  ];

  protected readonly form = inject(FormBuilder).nonNullable.group({
    fullName: ['', Validators.required],
    email: ['', [Validators.required, Validators.email]],
    phone: ['', [Validators.required, Validators.minLength(6)]],
    address: ['', Validators.required],
    city: ['', Validators.required],
    country: ['', Validators.required],
    postal: ['', [Validators.required, Validators.minLength(3)]],
    cardName: ['', Validators.required],
    cardNumber: ['', Validators.required],
    expiry: ['', [Validators.required, Validators.pattern(/^(0[1-9]|1[0-2])\/\d{2}$/)]],
    cvc: ['', [Validators.required, Validators.pattern(/^\d{3,4}$/)]],
    terms: [false, Validators.requiredTrue],
  });

  protected readonly discount = computed(() => promoDiscount(this.cart.subtotal(), this.promo()));
  protected readonly merchandise = computed(() => roundMoney(this.cart.subtotal() - this.discount()));
  protected readonly shipping = computed(() => shippingFee(this.merchandise()));
  protected readonly total = computed(() => roundMoney(this.merchandise() + this.shipping()));

  constructor() {
    inject(Title).setTitle('Checkout · VELORA');
  }

  protected invalid(name: string): boolean {
    const control = this.form.get(name);
    return this.submitted() && !!control && control.invalid;
  }

  protected onPromo(event: Event): void {
    this.promoInput.set((event.target as HTMLInputElement).value);
  }

  protected applyPromo(event: Event): void {
    event.preventDefault();
    const code = this.promoInput().trim().toUpperCase();
    if (!code) {
      this.promo.set(null);
      this.promoError.set('');
      return;
    }
    if (!isPromoCode(code)) {
      this.promo.set(null);
      this.promoError.set('That code is not active. Try VELORA10 or CLUB15.');
      return;
    }
    this.promo.set(code);
    this.promoError.set('');
  }

  protected submit(event: Event): void {
    event.preventDefault();
    this.submitted.set(true);
    this.cardError.set('');
    const digits = this.form.controls.cardNumber.value.replace(/\s+/g, '');
    if (!/^\d{16}$/.test(digits)) {
      this.cardError.set('Enter a 16-digit card number.');
    }
    if (this.form.invalid || this.cardError()) {
      return;
    }
    const raw = this.form.getRawValue();
    const customer: CustomerDetails = {
      fullName: raw.fullName.trim(),
      email: raw.email.trim(),
      phone: raw.phone.trim(),
      address: raw.address.trim(),
      city: raw.city.trim(),
      country: raw.country,
      postal: raw.postal.trim(),
    };
    const order = this.orders.place({
      customer,
      promo: this.promo(),
      discount: this.discount(),
      shipping: this.shipping(),
    });
    if (!order) {
      return;
    }
    void this.router.navigate(['/order', order.id]);
  }
}

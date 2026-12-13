import { Component, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { CatalogService } from '../../services/catalog.service';
import { ToastService } from '../../services/toast.service';

@Component({
  selector: 'app-footer',
  imports: [RouterLink],
  templateUrl: './footer.html',
})
export class Footer {
  protected readonly catalog = inject(CatalogService);
  private readonly toast = inject(ToastService);
  protected readonly year = new Date().getFullYear();
  protected readonly email = signal('');
  protected readonly joined = signal(false);

  protected onEmail(event: Event): void {
    this.email.set((event.target as HTMLInputElement).value);
  }

  protected join(event: Event): void {
    event.preventDefault();
    if (!this.email().includes('@')) {
      this.toast.show('Enter a valid email.');
      return;
    }
    this.joined.set(true);
  }
}

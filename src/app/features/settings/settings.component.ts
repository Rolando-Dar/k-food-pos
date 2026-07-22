import { Component, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';

interface Settings {
  businessName: string;
  currency: string;
  ownerName: string;
  address: string;
  phone: string;
  paymentMethods: { name: string; active: boolean }[];
  categories: string[];
}

@Component({
  selector: 'app-settings',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './settings.component.html',
  styleUrl: './settings.component.scss',
})
export class SettingsComponent {
  private readonly STORAGE_KEY = 'kfp_settings';

  settings = signal<Settings>(this.load());
  newCategory = signal('');
  savedFlag = signal(false);

  private load(): Settings {
    try {
      const raw = localStorage.getItem(this.STORAGE_KEY);
      if (raw) return JSON.parse(raw);
    } catch {}
    return {
      businessName: 'K-Food POS',
      currency: 'Bs',
      ownerName: 'Ji-Eun Lee',
      address: 'Av. Coreana #123, La Paz',
      phone: '+591 700 12345',
      paymentMethods: [
        { name: 'Efectivo', active: true },
        { name: 'QR', active: true },
        { name: 'Tarjeta', active: true },
        { name: 'Transferencia', active: true },
      ],
      categories: [
        'Ramen',
        'Pollo coreano',
        'Yakisoba',
        'Bebidas',
        'Snacks',
        'Fideos instantáneos',
        'Salsas',
      ],
    };
  }

  togglePayment(index: number) {
    this.settings.update((s) => {
      const pm = [...s.paymentMethods];
      pm[index] = { ...pm[index], active: !pm[index].active };
      return { ...s, paymentMethods: pm };
    });
  }

  addCategory() {
    const name = this.newCategory().trim();
    if (!name) return;
    if (this.settings().categories.includes(name)) {
      this.newCategory.set('');
      return;
    }
    this.settings.update((s) => ({
      ...s,
      categories: [...s.categories, name],
    }));
    this.newCategory.set('');
  }

  removeCategory(name: string) {
    this.settings.update((s) => ({
      ...s,
      categories: s.categories.filter((c) => c !== name),
    }));
  }

  save() {
    try {
      localStorage.setItem(this.STORAGE_KEY, JSON.stringify(this.settings()));
    } catch {}
    this.savedFlag.set(true);
    setTimeout(() => this.savedFlag.set(false), 2200);
  }

  updateField<K extends keyof Settings>(key: K, value: Settings[K]) {
    this.settings.update((s) => ({ ...s, [key]: value }));
  }
}

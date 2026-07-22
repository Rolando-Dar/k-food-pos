import { Component, computed, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import { DataService } from '../../core/services/data.service';
import { Dish, PaymentMethod, Product, Sale, SaleItem, SaleType } from '../../core/models';

interface CatalogItem {
  id: string;
  name: string;
  kind: 'plato' | 'producto';
  category: string;
  price: number;
  available: boolean;
  stock?: number;
  description?: string;
}

@Component({
  selector: 'app-sales',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './sales.component.html',
  styleUrls: ['./sales.component.scss']
})
export class SalesComponent {
  data = inject(DataService);
  private router = inject(Router);

  // Filters
  activeFilter = signal<string>('Todos');
  filters = ['Todos', 'Platos', 'Productos Coreanos', 'Bebidas', 'Ramen', 'Pollo coreano', 'Yakisoba', 'Snacks', 'Fideos instantáneos'];

  // Cart
  cart = signal<SaleItem[]>([]);
  saleType = signal<SaleType>('local');
  paymentMethod = signal<PaymentMethod>('efectivo');

  // Modals
  showConfirmModal = signal<boolean>(false);
  lastSale = signal<Sale | null>(null);
  showReceiptModal = signal<boolean>(false);

  catalog = computed<CatalogItem[]>(() => {
    const dishes: CatalogItem[] = this.data.dishes()
      .filter(d => d.available)
      .map(d => ({ id: d.id, name: d.name, kind: 'plato', category: d.category, price: d.price, available: d.available, description: d.description }));
    const products: CatalogItem[] = this.data.products()
      .filter(p => p.available && p.stock > 0)
      .map(p => ({ id: p.id, name: p.name, kind: 'producto', category: p.category, price: p.price, available: p.available, stock: p.stock }));
    return [...dishes, ...products];
  });

  filtered = computed<CatalogItem[]>(() => {
    const f = this.activeFilter();
    if (f === 'Todos') return this.catalog();
    if (f === 'Platos') return this.catalog().filter(i => i.kind === 'plato');
    if (f === 'Productos Coreanos') return this.catalog().filter(i => i.kind === 'producto');
    return this.catalog().filter(i => i.category.toLowerCase() === f.toLowerCase());
  });

  total = computed(() => this.cart().reduce((s, i) => s + i.price * i.quantity, 0));
  itemCount = computed(() => this.cart().reduce((s, i) => s + i.quantity, 0));

  addToCart(item: CatalogItem) {
    const current = this.cart();
    const existing = current.find(c => c.id === item.id);
    if (existing) {
      if (item.kind === 'producto' && item.stock !== undefined && existing.quantity >= item.stock) return;
      this.cart.set(current.map(c => c.id === item.id ? { ...c, quantity: c.quantity + 1 } : c));
    } else {
      this.cart.set([...current, {
        id: item.id,
        name: item.name,
        kind: item.kind,
        price: item.price,
        quantity: 1,
        category: item.category
      }]);
    }
  }

  inc(id: string) {
    const item = this.catalog().find(i => i.id === id);
    const current = this.cart().find(c => c.id === id);
    if (item?.kind === 'producto' && item.stock !== undefined && current && current.quantity >= item.stock) return;
    this.cart.update(arr => arr.map(c => c.id === id ? { ...c, quantity: c.quantity + 1 } : c));
  }

  dec(id: string) {
    this.cart.update(arr => arr
      .map(c => c.id === id ? { ...c, quantity: c.quantity - 1 } : c)
      .filter(c => c.quantity > 0)
    );
  }

  remove(id: string) {
    this.cart.update(arr => arr.filter(c => c.id !== id));
  }

  cancel() {
    this.cart.set([]);
  }

  confirm() {
    if (this.cart().length === 0) return;
    this.data.createSale(this.cart(), this.paymentMethod(), this.saleType()).subscribe(sale => {
      this.lastSale.set(sale);
      this.cart.set([]);
      this.showConfirmModal.set(true);
    });
  }

  closeConfirm() { this.showConfirmModal.set(false); }
  openReceipt() {
    this.showConfirmModal.set(false);
    this.showReceiptModal.set(true);
  }
  closeReceipt() { this.showReceiptModal.set(false); }

  newSale() {
    this.showConfirmModal.set(false);
    this.lastSale.set(null);
  }

  methodLabel(m: PaymentMethod): string {
    return { efectivo: 'Efectivo', qr: 'QR', tarjeta: 'Tarjeta', transferencia: 'Transferencia' }[m];
  }

  itemEmoji(item: CatalogItem): string {
    const map: Record<string, string> = {
      'Ramen': '🍜', 'Pollo coreano': '🍗', 'Yakisoba': '🍝',
      'Sides': '🥢', 'Bebidas': '🥤', 'Snacks': '🍿',
      'Fideos instantáneos': '🍜', 'Refrigerados': '🥬', 'Salsas': '🌶️'
    };
    return map[item.category] || '🍴';
  }
}

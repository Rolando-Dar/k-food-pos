import { Component, computed, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { DataService } from '../../core/services/data.service';
import { Product } from '../../core/models';

@Component({
  selector: 'app-products',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './products.component.html',
  styleUrls: ['./products.component.scss']
})
export class ProductsComponent {
  data = inject(DataService);

  search = signal('');
  category = signal('Todas');
  stockFilter = signal<'all' | 'ok' | 'bajo' | 'agotado'>('all');

  categories = computed(() => {
    const set = new Set<string>(['Todas']);
    this.data.products().forEach(p => set.add(p.category));
    return Array.from(set);
  });

  filtered = computed(() => {
    const q = this.search().toLowerCase().trim();
    const cat = this.category();
    const st = this.stockFilter();
    return this.data.products().filter(p => {
      if (q && !p.name.toLowerCase().includes(q) && !p.category.toLowerCase().includes(q)) return false;
      if (cat !== 'Todas' && p.category !== cat) return false;
      const status = this.data.getStockStatus(p);
      if (st !== 'all' && status !== st) return false;
      return true;
    });
  });

  totals = computed(() => {
    const arr = this.data.products();
    const bajo = arr.filter(p => this.data.getStockStatus(p) === 'bajo').length;
    const agotados = arr.filter(p => this.data.getStockStatus(p) === 'agotado').length;
    return { total: arr.length, bajo, agotados };
  });

  showModal = signal(false);
  showStockModal = signal(false);
  editing = signal<Product | null>(null);
  stockTarget = signal<Product | null>(null);

  form = signal<Omit<Product, 'id'>>({
    name: '', category: '', price: 0, stock: 0, minStock: 0, available: true, cost: 0
  });

  stockForm = signal({
    type: 'ingreso' as 'ingreso' | 'ajuste' | 'salida',
    quantity: 0,
    reason: 'Compra de mercadería'
  });

  reasons = ['Compra de mercadería', 'Corrección de stock', 'Producto dañado', 'Producto vencido'];

  openCreate() {
    this.editing.set(null);
    const firstCat = this.data.productCategories()[0] ?? '';
    this.form.set({ name: '', category: firstCat, price: 0, stock: 0, minStock: 0, available: true, cost: 0 });
    this.showModal.set(true);
  }
  openEdit(p: Product) {
    this.editing.set(p);
    this.form.set({ ...p });
    this.showModal.set(true);
  }
  closeModal() { this.showModal.set(false); }

  save() {
    const f = this.form();
    if (!f.name || f.price <= 0) return;
    if (this.editing()) {
      this.data.updateProduct(this.editing()!.id, f);
    } else {
      this.data.addProduct(f);
    }
    this.closeModal();
  }

  openStock(p: Product) {
    this.stockTarget.set(p);
    this.stockForm.set({ type: 'ingreso', quantity: 0, reason: 'Compra de mercadería' });
    this.showStockModal.set(true);
  }
  closeStock() { this.showStockModal.set(false); }

  saveStock() {
    const t = this.stockTarget();
    const f = this.stockForm();
    if (!t || f.quantity <= 0) return;
    this.data.adjustStock(t.id, f.type, f.quantity, f.reason);
    this.closeStock();
  }

  statusInfo(p: Product) {
    const s = this.data.getStockStatus(p);
    if (s === 'agotado') return { label: 'Agotado', cls: 'badge-danger' };
    if (s === 'bajo') return { label: 'Bajo stock', cls: 'badge-warning' };
    return { label: 'OK', cls: 'badge-success' };
  }

  emoji(cat: string): string {
    const map: Record<string, string> = {
      'Fideos instantáneos': '🍜', 'Bebidas': '🥤', 'Snacks': '🍿',
      'Salsas': '🌶️', 'Refrigerados': '🥬'
    };
    return map[cat] || '📦';
  }

  updateField<K extends keyof Omit<Product, 'id'>>(key: K, value: Omit<Product, 'id'>[K]) {
    this.form.update(f => ({ ...f, [key]: value }));
  }
  updateStockField(key: 'type' | 'quantity' | 'reason', value: any) {
    this.stockForm.update(f => ({ ...f, [key]: value }));
  }
}

import { Component, computed, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { DataService } from '../../core/services/data.service';
import { Product } from '../../core/models';

@Component({
  selector: 'app-stock',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './stock.component.html',
  styleUrls: ['./stock.component.scss']
})
export class StockComponent {
  data = inject(DataService);

  search = signal('');
  statusFilter = signal<'all' | 'ok' | 'bajo' | 'agotado'>('all');

  filtered = computed(() => {
    const q = this.search().toLowerCase().trim();
    const st = this.statusFilter();
    return this.data.products().filter(p => {
      if (q && !p.name.toLowerCase().includes(q)) return false;
      const status = this.data.getStockStatus(p);
      if (st !== 'all' && status !== st) return false;
      return true;
    });
  });

  showModal = signal(false);
  target = signal<Product | null>(null);
  form = signal({
    type: 'ingreso' as 'ingreso' | 'ajuste' | 'salida',
    quantity: 0,
    reason: 'Compra de mercadería'
  });

  reasons = ['Compra de mercadería', 'Corrección de stock', 'Producto dañado', 'Producto vencido'];

  open(p: Product, type: 'ingreso' | 'ajuste' | 'salida' = 'ingreso') {
    this.target.set(p);
    this.form.set({ type, quantity: 0, reason: 'Compra de mercadería' });
    this.showModal.set(true);
  }
  close() { this.showModal.set(false); }
  save() {
    const t = this.target();
    const f = this.form();
    if (!t || f.quantity <= 0) return;
    this.data.adjustStock(t.id, f.type, f.quantity, f.reason);
    this.close();
  }
  update<K extends keyof typeof this.form extends never ? never : 'type' | 'quantity' | 'reason'>(key: K, value: any) {
    this.form.update(f => ({ ...f, [key]: value }));
  }

  statusInfo(p: Product) {
    const s = this.data.getStockStatus(p);
    if (s === 'agotado') return { label: 'Sin stock', cls: 'badge-danger' };
    if (s === 'bajo') return { label: 'Bajo stock', cls: 'badge-warning' };
    return { label: 'OK', cls: 'badge-success' };
  }
}

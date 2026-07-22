import { Component, computed, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { DataService } from '../../core/services/data.service';
import { PaymentMethod, Sale } from '../../core/models';

@Component({
  selector: 'app-reports',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './reports.component.html',
  styleUrls: ['./reports.component.scss']
})
export class ReportsComponent {
  data = inject(DataService);

  from = signal(this.toDateInput(this.daysAgo(14)));
  to = signal(this.toDateInput(new Date()));
  methodFilter = signal<'all' | PaymentMethod>('all');
  typeFilter = signal<'all' | 'plato' | 'producto'>('all');

  tab = signal<'platos' | 'productos'>('platos');

  showDetail = signal<Sale | null>(null);

  filtered = computed(() => {
    const f = new Date(this.from()).getTime();
    const t = new Date(this.to()).getTime() + 86_400_000 - 1;
    const mf = this.methodFilter();
    const tf = this.typeFilter();
    return this.data.sales().filter(s => {
      const d = new Date(s.date).getTime();
      if (d < f || d > t) return false;
      if (mf !== 'all' && s.method !== mf) return false;
      if (tf !== 'all' && !s.items.some(i => i.kind === tf)) return false;
      return true;
    });
  });

  stats = computed(() => {
    const arr = this.filtered();
    const total = arr.reduce((s, x) => s + x.total, 0);
    const count = arr.length;
    const avg = count ? total / count : 0;
    const byMethod: Record<string, number> = { efectivo: 0, qr: 0, tarjeta: 0, transferencia: 0 };
    arr.forEach(s => byMethod[s.method] = (byMethod[s.method] || 0) + s.total);
    return { total, count, avg, byMethod };
  });

  methodPct(m: string): number {
    const t = this.stats().total;
    if (!t) return 0;
    return Math.round((this.stats().byMethod[m] || 0) / t * 100);
  }

  bestDishes = computed(() => {
    const counts: Record<string, { name: string; qty: number; revenue: number }> = {};
    this.filtered().forEach(s => {
      s.items.filter(i => i.kind === 'plato').forEach(i => {
        counts[i.id] = counts[i.id] || { name: i.name, qty: 0, revenue: 0 };
        counts[i.id]!.qty += i.quantity;
        counts[i.id]!.revenue += i.price * i.quantity;
      });
    });
    return Object.values(counts).sort((a, b) => b.qty - a.qty).slice(0, 5);
  });

  bestProducts = computed(() => {
    const counts: Record<string, { name: string; qty: number; revenue: number }> = {};
    this.filtered().forEach(s => {
      s.items.filter(i => i.kind === 'producto').forEach(i => {
        counts[i.id] = counts[i.id] || { name: i.name, qty: 0, revenue: 0 };
        counts[i.id]!.qty += i.quantity;
        counts[i.id]!.revenue += i.price * i.quantity;
      });
    });
    return Object.values(counts).sort((a, b) => b.qty - a.qty).slice(0, 5);
  });

  daysAgo(n: number) {
    const d = new Date();
    d.setDate(d.getDate() - n);
    return d;
  }
  toDateInput(d: Date) {
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`;
  }

  methodLabel(m: PaymentMethod): string {
    return { efectivo: 'Efectivo', qr: 'QR', tarjeta: 'Tarjeta', transferencia: 'Transferencia' }[m];
  }

  formatDateTime(d: string): string {
    const dt = new Date(d);
    const months = ['Ene','Feb','Mar','Abr','May','Jun','Jul','Ago','Sep','Oct','Nov','Dic'];
    return `${dt.getDate()} ${months[dt.getMonth()]}, ${String(dt.getHours()).padStart(2,'0')}:${String(dt.getMinutes()).padStart(2,'0')}`;
  }

  openDetail(s: Sale) { this.showDetail.set(s); }
  closeDetail() { this.showDetail.set(null); }
}

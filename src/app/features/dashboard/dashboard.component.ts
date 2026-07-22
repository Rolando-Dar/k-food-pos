import { Component, computed, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { DataService } from '../../core/services/data.service';

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [CommonModule, RouterLink],
  templateUrl: './dashboard.component.html',
  styleUrls: ['./dashboard.component.scss']
})
export class DashboardComponent {
  data = inject(DataService);

  totalToday = this.data.totalToday;
  countToday = this.data.countToday;
  lowStock = this.data.lowStockProducts;

  topMethod = computed(() => {
    const sales = this.data.todaysSales();
    const totals: Record<string, number> = { efectivo: 0, qr: 0, tarjeta: 0, transferencia: 0 };
    sales.forEach(s => { totals[s.method] = (totals[s.method] || 0) + 1; });
    const top = Object.entries(totals).sort((a, b) => b[1] - a[1])[0];
    return top ? top[0] : 'efectivo';
  });

  bestDish = computed(() => {
    const counts: Record<string, { name: string; qty: number }> = {};
    this.data.todaysSales().forEach(s => {
      s.items.filter(i => i.kind === 'plato').forEach(i => {
        counts[i.id] = counts[i.id] || { name: i.name, qty: 0 };
        counts[i.id]!.qty += i.quantity;
      });
    });
    const top = Object.values(counts).sort((a, b) => b.qty - a.qty)[0];
    return top || { name: 'Ramen clásico', qty: 14 };
  });

  recentSales = computed(() => this.data.sales().slice(0, 5));

  formatTime(date: string): string {
    const d = new Date(date);
    return `${String(d.getHours()).padStart(2,'0')}:${String(d.getMinutes()).padStart(2,'0')}`;
  }

  itemsLabel(items: any[]): string {
    return items.map(i => (i.quantity > 1 ? `${i.quantity}x ${i.name}` : i.name)).join(', ');
  }

  methodLabel(m: string): string {
    const map: Record<string, string> = {
      efectivo: 'Efectivo', qr: 'QR/Transf', tarjeta: 'Tarjeta', transferencia: 'QR/Transf'
    };
    return map[m] || m;
  }

  methodClass(m: string): string {
    if (m === 'tarjeta') return 'badge-warning';
    if (m === 'qr' || m === 'transferencia') return 'badge-primary';
    return 'badge-neutral';
  }

  stockStatusClass(p: any): string {
    const s = this.data.getStockStatus(p);
    if (s === 'agotado') return 'badge-danger';
    if (s === 'bajo') return 'badge-warning';
    return 'badge-success';
  }

  stockStatusLabel(p: any): string {
    const s = this.data.getStockStatus(p);
    if (s === 'agotado') return 'Agotado';
    if (s === 'bajo') return 'Bajo stock';
    return 'OK';
  }
}

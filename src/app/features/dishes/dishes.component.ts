import { Component, computed, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { DataService } from '../../core/services/data.service';
import { Dish } from '../../core/models';

@Component({
  selector: 'app-dishes',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './dishes.component.html',
  styleUrls: ['./dishes.component.scss']
})
export class DishesComponent {
  data = inject(DataService);

  search = signal('');
  category = signal('All');
  status = signal<'all' | 'available' | 'unavailable'>('all');

  categories = ['All', 'Ramen', 'Pollo coreano', 'Yakisoba', 'Sides'];

  filtered = computed(() => {
    const q = this.search().toLowerCase().trim();
    const cat = this.category();
    const st = this.status();
    return this.data.dishes().filter(d => {
      if (q && !d.name.toLowerCase().includes(q)) return false;
      if (cat !== 'All' && d.category !== cat) return false;
      if (st === 'available' && !d.available) return false;
      if (st === 'unavailable' && d.available) return false;
      return true;
    });
  });

  showModal = signal(false);
  editing = signal<Dish | null>(null);
  form = signal<Omit<Dish, 'id'>>({
    name: '', category: 'Ramen', price: 0, description: '', available: true
  });

  openCreate() {
    this.editing.set(null);
    this.form.set({ name: '', category: 'Ramen', price: 0, description: '', available: true });
    this.showModal.set(true);
  }
  openEdit(d: Dish) {
    this.editing.set(d);
    this.form.set({ ...d });
    this.showModal.set(true);
  }
  closeModal() { this.showModal.set(false); }

  save() {
    const f = this.form();
    if (!f.name || f.price <= 0) return;
    if (this.editing()) {
      this.data.updateDish(this.editing()!.id, f);
    } else {
      this.data.addDish(f);
    }
    this.closeModal();
  }

  toggle(d: Dish) { this.data.toggleDish(d.id); }

  emoji(cat: string): string {
    const map: Record<string, string> = {
      'Ramen': '🍜', 'Pollo coreano': '🍗', 'Yakisoba': '🍝', 'Sides': '🥢'
    };
    return map[cat] || '🍴';
  }

  updateField<K extends keyof Omit<Dish, 'id'>>(key: K, value: Omit<Dish, 'id'>[K]) {
    this.form.update(f => ({ ...f, [key]: value }));
  }
}

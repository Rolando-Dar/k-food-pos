import { Component, signal, inject, computed } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink, RouterLinkActive, RouterOutlet, Router, NavigationEnd } from '@angular/router';
import { AuthService } from '../../../core/services/auth.service';
import { filter } from 'rxjs/operators';

interface NavItem { label: string; icon: string; route: string; }

@Component({
  selector: 'app-layout',
  standalone: true,
  imports: [CommonModule, RouterLink, RouterLinkActive, RouterOutlet],
  templateUrl: './layout.component.html',
  styleUrls: ['./layout.component.scss']
})
export class LayoutComponent {
  auth = inject(AuthService);
  private router = inject(Router);

  navItems: NavItem[] = [
    { label: 'Dashboard', icon: 'dashboard', route: '/app/dashboard' },
    { label: 'Nueva venta', icon: 'point_of_sale', route: '/app/sales' },
    { label: 'Platos', icon: 'restaurant', route: '/app/dishes' },
    { label: 'Productos', icon: 'inventory_2', route: '/app/products' },
    { label: 'Stock', icon: 'warehouse', route: '/app/stock' },
    { label: 'Reportes', icon: 'bar_chart', route: '/app/reports' },
    { label: 'Configuración', icon: 'settings', route: '/app/settings' },
  ];

  sidebarOpen = signal<boolean>(false);
  currentDate = computed(() => {
    const d = new Date();
    const months = ['Ene','Feb','Mar','Abr','May','Jun','Jul','Ago','Sep','Oct','Nov','Dic'];
    return `${d.getDate()} ${months[d.getMonth()]} ${d.getFullYear()}`;
  });

  pageTitle = signal<string>('Dashboard');

  constructor() {
    this.updateTitle(this.router.url);
    this.router.events.pipe(filter(e => e instanceof NavigationEnd)).subscribe((e: any) => {
      this.updateTitle(e.urlAfterRedirects);
      this.sidebarOpen.set(false);
    });
  }

  private updateTitle(url: string) {
    const titles: Record<string, string> = {
      '/app/dashboard': 'Resumen General',
      '/app/sales': 'New Sale',
      '/app/dishes': 'Dishes Management',
      '/app/products': 'Products & Stock',
      '/app/stock': 'Inventario',
      '/app/reports': 'Reports Overview',
      '/app/settings': 'Configuración',
    };
    const match = Object.keys(titles).find(k => url.startsWith(k));
    this.pageTitle.set(match ? titles[match]! : 'K-Food POS');
  }

  toggleSidebar() { this.sidebarOpen.update(v => !v); }
  closeSidebar() { this.sidebarOpen.set(false); }
  logout() { this.auth.logout(); }
}

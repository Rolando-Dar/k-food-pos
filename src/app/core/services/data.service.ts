import { Injectable, computed, inject, signal } from '@angular/core';
import { Observable, forkJoin, map, tap } from 'rxjs';
import {
  Dish, Product, Sale, SaleItem, StockMovement,
  PaymentMethod, SaleType,
  ApiItem, ApiSale,
  PM_TO_API, ST_TO_API, SMT_TO_API, REASON_TO_API,
  apiItemToDish, apiItemToProduct, apiSaleToFe,
} from '../models';
import { ItemsApiService } from './api/items-api.service';
import { SalesApiService } from './api/sales-api.service';
import { StockApiService } from './api/stock-api.service';
import { CategoriesApiService } from './api/categories-api.service';

@Injectable({ providedIn: 'root' })
export class DataService {
  private itemsApi = inject(ItemsApiService);
  private salesApi = inject(SalesApiService);
  private stockApi = inject(StockApiService);
  private categoriesApi = inject(CategoriesApiService);

  // Writable state
  private _dishes = signal<Dish[]>([]);
  private _products = signal<Product[]>([]);
  private _sales = signal<Sale[]>([]);
  private _movements = signal<StockMovement[]>([]);
  private _categories = signal<ApiCategory[]>([]);

  // Category name → UUID map for mutations
  private _categoryMap = new Map<string, string>();

  loading = signal(false);

  // Public readonly signals
  dishes = this._dishes.asReadonly();
  products = this._products.asReadonly();
  sales = this._sales.asReadonly();
  movements = this._movements.asReadonly();
  categories = this._categories.asReadonly();

  productCategories = computed(() =>
    this._categories().filter(c => c.type === 'PRODUCT' && c.active).map(c => c.name)
  );
  dishCategories = computed(() =>
    this._categories().filter(c => c.type === 'FOOD' && c.active).map(c => c.name)
  );

  // Derived
  todaysSales = computed(() => {
    const today = new Date().toDateString();
    return this._sales().filter(s => new Date(s.date).toDateString() === today);
  });
  totalToday = computed(() => this.todaysSales().reduce((a, b) => a + b.total, 0));
  countToday = computed(() => this.todaysSales().length);
  lowStockProducts = computed(() => this._products().filter(p => p.stock <= p.minStock));

  constructor() {
    if (typeof localStorage !== 'undefined' && localStorage.getItem('kfood_token')) {
      this.loadAll();
    }
  }

  loadAll(): void {
    this.loading.set(true);
    forkJoin([
      this.categoriesApi.getAll(),
      this.itemsApi.getAll('FOOD'),
      this.itemsApi.getAll('PRODUCT'),
      this.salesApi.getAll(),
    ]).subscribe({
      next: ([categories, foodItems, productItems, sales]) => {
        this._categoryMap.clear();
        categories.forEach(c => this._categoryMap.set(c.name, c.id));
        this._categories.set(categories);
        this._dishes.set(foodItems.map(apiItemToDish));
        this._products.set(productItems.map(apiItemToProduct));
        this._sales.set(sales.map(apiSaleToFe));
        this.loading.set(false);
      },
      error: () => this.loading.set(false),
    });
  }

  private reloadItems(): void {
    forkJoin([
      this.itemsApi.getAll('FOOD'),
      this.itemsApi.getAll('PRODUCT'),
    ]).subscribe(([food, products]) => {
      this._dishes.set(food.map(apiItemToDish));
      this._products.set(products.map(apiItemToProduct));
    });
  }

  // ----- Dish CRUD -----

  addDish(d: Omit<Dish, 'id'>): void {
    const categoryId = this._categoryMap.get(d.category);
    if (!categoryId) { console.error(`Categoría no encontrada: ${d.category}`); return; }
    this.itemsApi.create({
      name: d.name,
      description: d.description,
      type: 'FOOD',
      categoryId,
      price: d.price,
      available: d.available ?? true,
    }).subscribe(() => this.reloadItems());
  }

  updateDish(id: string, patch: Partial<Dish>): void {
    const dto: Record<string, unknown> = {};
    if (patch.name !== undefined) dto['name'] = patch.name;
    if (patch.description !== undefined) dto['description'] = patch.description;
    if (patch.price !== undefined) dto['price'] = patch.price;
    if (patch.available !== undefined) dto['available'] = patch.available;
    if (patch.category !== undefined) {
      const cid = this._categoryMap.get(patch.category);
      if (cid) dto['categoryId'] = cid;
    }
    this.itemsApi.update(id, dto as any).subscribe(() => this.reloadItems());
  }

  toggleDish(id: string): void {
    this.itemsApi.toggleAvailability(id).subscribe(updated => {
      this._dishes.update(arr => arr.map(d => d.id === id ? { ...d, available: updated.available } : d));
    });
  }

  // ----- Product CRUD -----

  addProduct(p: Omit<Product, 'id'>): void {
    const categoryId = this._categoryMap.get(p.category);
    if (!categoryId) { console.error(`Categoría no encontrada: ${p.category}`); return; }
    this.itemsApi.create({
      name: p.name,
      type: 'PRODUCT',
      categoryId,
      price: p.price,
      cost: p.cost,
      manageStock: true,
      stock: p.stock,
      minStock: p.minStock,
      available: p.available ?? true,
      expirationDate: p.expiration,
    }).subscribe(() => this.reloadItems());
  }

  updateProduct(id: string, patch: Partial<Product>): void {
    const dto: Record<string, unknown> = {};
    if (patch.name !== undefined) dto['name'] = patch.name;
    if (patch.price !== undefined) dto['price'] = patch.price;
    if (patch.cost !== undefined) dto['cost'] = patch.cost;
    if (patch.stock !== undefined) dto['stock'] = patch.stock;
    if (patch.minStock !== undefined) dto['minStock'] = patch.minStock;
    if (patch.available !== undefined) dto['available'] = patch.available;
    if (patch.expiration !== undefined) dto['expirationDate'] = patch.expiration;
    if (patch.category !== undefined) {
      const cid = this._categoryMap.get(patch.category);
      if (cid) dto['categoryId'] = cid;
    }
    this.itemsApi.update(id, dto as any).subscribe(() => this.reloadItems());
  }

  toggleProduct(id: string): void {
    this.itemsApi.toggleAvailability(id).subscribe(updated => {
      this._products.update(arr => arr.map(p => p.id === id ? { ...p, available: updated.available } : p));
    });
  }

  adjustStock(productId: string, type: 'ingreso' | 'ajuste' | 'salida', quantity: number, reason: string): void {
    this.stockApi.adjust({
      itemId: productId,
      movementType: SMT_TO_API[type],
      quantity,
      reason: REASON_TO_API[reason] ?? 'MANUAL_ADJUSTMENT',
    }).subscribe(() => this.reloadItems());
  }

  // ----- Sale -----

  createSale(items: SaleItem[], method: PaymentMethod, type: SaleType): Observable<Sale> {
    const dto = {
      saleType: ST_TO_API[type],
      paymentMethod: PM_TO_API[method],
      items: items.map(i => ({ itemId: i.id, quantity: i.quantity })),
    };
    return this.salesApi.create(dto).pipe(
      tap(apiSale => {
        this._sales.update(arr => [apiSaleToFe(apiSale), ...arr]);
        this.reloadItems();
      }),
      map(apiSale => apiSaleToFe(apiSale)),
    );
  }

  // ----- Helpers -----

  getStockStatus(p: Product): 'ok' | 'bajo' | 'agotado' {
    if (p.stock === 0) return 'agotado';
    if (p.stock <= p.minStock) return 'bajo';
    return 'ok';
  }
}

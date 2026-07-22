// ─── FE domain types (used by components) ────────────────────────────────────

export type ItemKind = 'plato' | 'producto';
export type PaymentMethod = 'efectivo' | 'qr' | 'tarjeta' | 'transferencia';
export type SaleType = 'local' | 'llevar';
export type StockStatus = 'ok' | 'bajo' | 'agotado';

export interface Dish {
  id: string;
  name: string;
  category: string;
  price: number;
  description?: string;
  available: boolean;
  image?: string;
}

export interface Product {
  id: string;
  name: string;
  category: string;
  price: number;
  cost?: number;
  stock: number;
  minStock: number;
  available: boolean;
  expiration?: string;
  image?: string;
  lastMovement?: string;
}

export interface SaleItem {
  id: string;
  name: string;
  kind: ItemKind;
  price: number;
  quantity: number;
  category: string;
}

export interface Sale {
  id: string;
  code: string;
  date: string;
  items: SaleItem[];
  total: number;
  method: PaymentMethod;
  type: SaleType;
}

export interface StockMovement {
  id: string;
  productId: string;
  productName: string;
  type: 'ingreso' | 'ajuste' | 'salida';
  quantity: number;
  reason: string;
  date: string;
}

export interface User {
  username: string;
  name: string;
  role: string;
  avatar?: string;
}

// ─── API response types (from BE) ────────────────────────────────────────────

export interface ApiCategory {
  id: string;
  name: string;
  type: 'FOOD' | 'PRODUCT';
  active: boolean;
}

export interface ApiItem {
  id: string;
  name: string;
  description: string | null;
  type: 'FOOD' | 'PRODUCT';
  category: ApiCategory;
  price: number;
  cost: number | null;
  stock: number | null;
  minStock: number | null;
  manageStock: boolean;
  available: boolean;
  expirationDate: string | null;
  updatedAt: string;
}

export interface ApiSaleDetail {
  id: string;
  itemName: string;
  itemType: 'FOOD' | 'PRODUCT';
  quantity: number;
  unitPrice: number;
  subtotal: number;
}

export interface ApiSale {
  id: string;
  saleCode: string;
  saleDate: string;
  subtotal: number;
  discount: number;
  total: number;
  paymentMethod: 'CASH' | 'QR' | 'CARD' | 'TRANSFER';
  saleType: 'LOCAL' | 'TAKEAWAY';
  status: 'COMPLETED' | 'CANCELLED';
  details: ApiSaleDetail[];
  user?: { id: string; name: string; username: string };
}

export interface ApiStockItem {
  id: string;
  name: string;
  category: string;
  stock: number | null;
  minStock: number | null;
  status: 'OK' | 'LOW_STOCK' | 'OUT_OF_STOCK';
}

// ─── Enum mappings (FE Spanish ↔ BE English) ─────────────────────────────────

export const PM_TO_API: Record<PaymentMethod, string> = {
  efectivo: 'CASH',
  qr: 'QR',
  tarjeta: 'CARD',
  transferencia: 'TRANSFER',
};

export const PM_FROM_API: Record<string, PaymentMethod> = {
  CASH: 'efectivo',
  QR: 'qr',
  CARD: 'tarjeta',
  TRANSFER: 'transferencia',
};

export const ST_TO_API: Record<SaleType, string> = {
  local: 'LOCAL',
  llevar: 'TAKEAWAY',
};

export const ST_FROM_API: Record<string, SaleType> = {
  LOCAL: 'local',
  TAKEAWAY: 'llevar',
};

export const SMT_TO_API: Record<string, 'IN' | 'OUT' | 'ADJUSTMENT'> = {
  ingreso: 'IN',
  ajuste: 'ADJUSTMENT',
  salida: 'OUT',
};

export const REASON_TO_API: Record<string, string> = {
  'Compra de mercadería': 'STOCK_PURCHASE',
  'Corrección de stock': 'MANUAL_ADJUSTMENT',
  'Producto dañado': 'DAMAGED_PRODUCT',
  'Producto vencido': 'EXPIRED_PRODUCT',
};

// ─── Mapper functions ─────────────────────────────────────────────────────────

export function apiItemToDish(item: ApiItem): Dish {
  return {
    id: item.id,
    name: item.name,
    category: item.category.name,
    price: item.price,
    description: item.description ?? undefined,
    available: item.available,
  };
}

export function apiItemToProduct(item: ApiItem): Product {
  return {
    id: item.id,
    name: item.name,
    category: item.category.name,
    price: item.price,
    cost: item.cost ?? undefined,
    stock: item.stock ?? 0,
    minStock: item.minStock ?? 0,
    available: item.available,
    expiration: item.expirationDate ?? undefined,
    lastMovement: item.updatedAt,
  };
}

export function apiSaleToFe(sale: ApiSale): Sale {
  return {
    id: sale.id,
    code: sale.saleCode,
    date: sale.saleDate,
    items: (sale.details ?? []).map(d => ({
      id: d.id,
      name: d.itemName,
      kind: d.itemType === 'FOOD' ? 'plato' : 'producto',
      price: d.unitPrice,
      quantity: d.quantity,
      category: '',
    })),
    total: sale.total,
    method: PM_FROM_API[sale.paymentMethod] ?? 'efectivo',
    type: ST_FROM_API[sale.saleType] ?? 'local',
  };
}

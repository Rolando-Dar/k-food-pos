import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../../environments/environment';
import { ApiItem } from '../../models';

export interface CreateItemPayload {
  name: string;
  description?: string;
  type: 'FOOD' | 'PRODUCT';
  categoryId: string;
  price: number;
  cost?: number;
  manageStock?: boolean;
  stock?: number;
  minStock?: number;
  available?: boolean;
  expirationDate?: string;
}

export interface UpdateItemPayload {
  name?: string;
  description?: string;
  categoryId?: string;
  price?: number;
  cost?: number;
  stock?: number;
  minStock?: number;
  available?: boolean;
  expirationDate?: string;
}

@Injectable({ providedIn: 'root' })
export class ItemsApiService {
  private http = inject(HttpClient);
  private base = `${environment.apiUrl}/items`;

  getAll(type?: 'FOOD' | 'PRODUCT'): Observable<ApiItem[]> {
    let params = new HttpParams();
    if (type) params = params.set('type', type);
    return this.http.get<ApiItem[]>(this.base, { params });
  }

  create(dto: CreateItemPayload): Observable<ApiItem> {
    return this.http.post<ApiItem>(this.base, dto);
  }

  update(id: string, dto: UpdateItemPayload): Observable<ApiItem> {
    return this.http.patch<ApiItem>(`${this.base}/${id}`, dto);
  }

  toggleAvailability(id: string): Observable<ApiItem> {
    return this.http.patch<ApiItem>(`${this.base}/${id}/toggle-availability`, {});
  }
}

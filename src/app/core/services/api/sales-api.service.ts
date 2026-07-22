import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../../environments/environment';
import { ApiSale } from '../../models';

export interface CreateSalePayload {
  saleType: string;
  paymentMethod: string;
  discount?: number;
  items: { itemId: string; quantity: number }[];
}

@Injectable({ providedIn: 'root' })
export class SalesApiService {
  private http = inject(HttpClient);
  private base = `${environment.apiUrl}/sales`;

  getAll(): Observable<ApiSale[]> {
    return this.http.get<ApiSale[]>(this.base);
  }

  create(dto: CreateSalePayload): Observable<ApiSale> {
    return this.http.post<ApiSale>(this.base, dto);
  }
}

import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../../environments/environment';
import { ApiStockItem } from '../../models';

export interface AdjustStockPayload {
  itemId: string;
  movementType: 'IN' | 'OUT' | 'ADJUSTMENT';
  quantity: number;
  reason: string;
  note?: string;
}

export interface StockMovementResponse {
  id: string;
  movementType: string;
  quantity: number;
  previousStock: number;
  newStock: number;
  reason: string;
  note: string | null;
  createdAt: string;
  item: { id: string; name: string };
}

@Injectable({ providedIn: 'root' })
export class StockApiService {
  private http = inject(HttpClient);
  private base = `${environment.apiUrl}/stock`;

  getStockList(): Observable<ApiStockItem[]> {
    return this.http.get<ApiStockItem[]>(this.base);
  }

  adjust(dto: AdjustStockPayload): Observable<StockMovementResponse> {
    return this.http.post<StockMovementResponse>(`${this.base}/adjust`, dto);
  }

  getMovements(): Observable<StockMovementResponse[]> {
    return this.http.get<StockMovementResponse[]>(`${this.base}/movements`);
  }
}

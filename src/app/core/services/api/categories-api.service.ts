import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../../environments/environment';
import { ApiCategory } from '../../models';

@Injectable({ providedIn: 'root' })
export class CategoriesApiService {
  private http = inject(HttpClient);
  private base = `${environment.apiUrl}/categories`;

  getAll(): Observable<ApiCategory[]> {
    return this.http.get<ApiCategory[]>(this.base);
  }
}

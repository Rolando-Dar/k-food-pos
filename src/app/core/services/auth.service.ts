import { Injectable, signal, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Router } from '@angular/router';
import { Observable, map, tap } from 'rxjs';
import { environment } from '../../../environments/environment';
import { User } from '../models';

interface LoginResponse {
  accessToken: string;
  user: { id: string; name: string; username: string };
}

@Injectable({ providedIn: 'root' })
export class AuthService {
  private http = inject(HttpClient);
  private router = inject(Router);
  private _user = signal<User | null>(null);
  user = this._user.asReadonly();

  constructor() {
    const stored = typeof localStorage !== 'undefined' ? localStorage.getItem('kfood_user') : null;
    if (stored) {
      try { this._user.set(JSON.parse(stored)); } catch {}
    }
  }

  login(username: string, password: string): Observable<boolean> {
    return this.http.post<LoginResponse>(`${environment.apiUrl}/auth/login`, { username, password }).pipe(
      tap(res => {
        localStorage.setItem('kfood_token', res.accessToken);
        const u: User = { username: res.user.username, name: res.user.name, role: 'Dueña' };
        this._user.set(u);
        localStorage.setItem('kfood_user', JSON.stringify(u));
      }),
      map(() => true as const),
    );
  }

  logout(): void {
    this._user.set(null);
    localStorage.removeItem('kfood_user');
    localStorage.removeItem('kfood_token');
    this.router.navigate(['/login']);
  }

  isLoggedIn(): boolean { return this._user() !== null; }
}

import { Component, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { AuthService } from '../../core/services/auth.service';
import { DataService } from '../../core/services/data.service';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './login.component.html',
  styleUrls: ['./login.component.scss']
})
export class LoginComponent {
  username = signal('');
  password = signal('');
  loading = signal(false);
  showPwd = signal(false);
  error = signal('');

  private auth = inject(AuthService);
  private data = inject(DataService);
  private router = inject(Router);

  submit() {
    this.loading.set(true);
    this.error.set('');
    this.auth.login(this.username(), this.password()).subscribe({
      next: () => {
        this.data.loadAll();
        this.loading.set(false);
        this.router.navigate(['/app/dashboard']);
      },
      error: () => {
        this.error.set('Usuario o contraseña incorrectos');
        this.loading.set(false);
      },
    });
  }
}

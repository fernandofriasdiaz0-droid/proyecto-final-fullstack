import { ChangeDetectorRef, Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { AuthService } from '../../services/auth.service';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  template: `
    <div class="login-page">
      <div class="login-card card">
        <div class="login-header">
          <div class="badge-icon">🩺</div>
          <h1>Medisys Admin</h1>
          <p>Panel Administrativo — Acceso exclusivo para administradores</p>
        </div>

        @if (errorMsg) {
          <div class="alert alert-error">{{ errorMsg }}</div>
        }

        <form [formGroup]="form" (ngSubmit)="onSubmit()">
          <div class="field">
            <label for="email">Correo electrónico</label>
            <input id="email" type="email" class="input" formControlName="email" placeholder="admin@medisys.com" />
          </div>

          <div class="field">
            <label for="password">Contraseña</label>
            <input id="password" type="password" class="input" formControlName="password" placeholder="••••••••" />
          </div>

          <button class="btn btn-primary" style="width: 100%; margin-top: 0.5rem;" [disabled]="loading || form.invalid">
            {{ loading ? 'Verificando...' : 'Ingresar al Panel Admin' }}
          </button>
        </form>

        <div class="demo-box">
          <small>Acceso rápido de demostración:</small>
          <button type="button" class="btn btn-secondary btn-sm" style="width: 100%;" (click)="llenarDemo()">
            🔐 Usar credenciales Admin (admin&#64;medisys.com)
          </button>
        </div>
      </div>
    </div>
  `,
  styles: [
    `
      .login-page {
        min-height: 100vh;
        display: flex;
        align-items: center;
        justify-content: center;
        background: linear-gradient(135deg, #0f172a 0%, #1e3a8a 100%);
        padding: 1rem;
      }
      .login-card {
        width: 100%;
        max-width: 420px;
        padding: 2rem;
      }
      .login-header {
        text-align: center;
        margin-bottom: 1.5rem;
      }
      .badge-icon {
        font-size: 2.5rem;
        margin-bottom: 0.5rem;
      }
      .login-header h1 {
        font-size: 1.5rem;
        margin-bottom: 0.25rem;
      }
      .login-header p {
        color: var(--muted);
        font-size: 0.875rem;
      }
      .field {
        margin-bottom: 1rem;
      }
      .field label {
        display: block;
        font-size: 0.85rem;
        font-weight: 600;
        margin-bottom: 0.35rem;
      }
      .demo-box {
        margin-top: 1.25rem;
        padding-top: 1rem;
        border-top: 1px solid var(--border);
        display: flex;
        flex-direction: column;
        gap: 0.5rem;
        text-align: center;
        color: var(--muted);
      }
    `,
  ],
})
export class LoginComponent {
  private readonly fb = inject(FormBuilder);
  private readonly auth = inject(AuthService);
  private readonly router = inject(Router);
  private readonly cdr = inject(ChangeDetectorRef);

  loading = false;
  errorMsg = '';

  form = this.fb.nonNullable.group({
    email: ['', [Validators.required, Validators.email]],
    password: ['', [Validators.required, Validators.minLength(6)]],
  });

  llenarDemo(): void {
    this.form.setValue({
      email: 'admin@medisys.com',
      password: 'Admin123!',
    });
  }

  onSubmit(): void {
    if (this.form.invalid) return;
    this.loading = true;
    this.errorMsg = '';

    const { email, password } = this.form.getRawValue();
    this.auth.login(email, password).subscribe({
      next: (res) => {
        this.loading = false;
        if (res.data.usuario.rol !== 'admin') {
          this.auth.logout();
          this.errorMsg = 'Esta cuenta es de Cliente. Usa el Portal de Clientes en Next.js o ingresa con una cuenta Admin.';
          this.cdr.markForCheck();
          return;
        }
        this.cdr.markForCheck();
        this.router.navigate(['/dashboard']);
      },
      error: (err) => {
        this.loading = false;
        this.errorMsg = err?.error?.message || 'No se pudo iniciar sesión. Verifica que el backend esté activo.';
        this.cdr.markForCheck();
      },
    });
  }
}

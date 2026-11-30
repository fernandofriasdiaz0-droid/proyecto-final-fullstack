import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';
import { AuthService } from './services/auth.service';
import { environment } from '../environments/environment';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [CommonModule, RouterOutlet, RouterLink, RouterLinkActive],
  template: `
    @if (auth.estaAutenticado && auth.esAdmin) {
      <div class="admin-shell">
        <aside class="sidebar">
          <div class="brand">
            <span class="logo">🩺</span>
            <div>
              <strong>Medisys Admin</strong>
              <small>Panel Angular</small>
            </div>
          </div>

          <nav class="nav">
            <a routerLink="/dashboard" routerLinkActive="active">📊 Dashboard</a>
            <a routerLink="/servicios" routerLinkActive="active">🏥 Servicios Médicos</a>
            <a routerLink="/citas" routerLinkActive="active">📅 Citas y Reservas</a>
            <a routerLink="/usuarios" routerLinkActive="active">👥 Usuarios y Roles</a>
          </nav>

          <div class="sidebar-footer">
            <a [href]="clientPortalUrl" target="_blank" rel="noopener" class="portal-link">
              🌐 Ir al Portal Clientes (Next.js) ↗
            </a>
            <div class="user-box">
              <strong>{{ auth.usuarioActual?.nombre }}</strong>
              <small>{{ auth.usuarioActual?.email }}</small>
            </div>
            <button class="btn btn-danger btn-sm" style="width: 100%;" (click)="auth.logout()">
              Cerrar Sesión
            </button>
          </div>
        </aside>

        <main class="content">
          <router-outlet />
        </main>
      </div>
    } @else {
      <router-outlet />
    }
  `,
  styles: [
    `
      .admin-shell {
        display: grid;
        grid-template-columns: 260px 1fr;
        min-height: 100vh;
      }
      .sidebar {
        background: var(--sidebar);
        color: #f8fafc;
        padding: 1.5rem 1rem;
        display: flex;
        flex-direction: column;
        justify-content: space-between;
      }
      .brand {
        display: flex;
        align-items: center;
        gap: 0.75rem;
        padding: 0 0.5rem 1.25rem;
        border-bottom: 1px solid #1e293b;
        margin-bottom: 1rem;
      }
      .logo {
        font-size: 1.8rem;
      }
      .brand strong {
        display: block;
        font-size: 1.05rem;
      }
      .brand small {
        color: #94a3b8;
        font-size: 0.75rem;
      }
      .nav {
        display: flex;
        flex-direction: column;
        gap: 0.35rem;
        flex: 1;
      }
      .nav a {
        color: #cbd5e1;
        text-decoration: none;
        padding: 0.7rem 0.9rem;
        border-radius: 8px;
        font-weight: 500;
        font-size: 0.9rem;
        transition: background 0.15s;
      }
      .nav a:hover,
      .nav a.active {
        background: var(--primary);
        color: #fff;
      }
      .sidebar-footer {
        border-top: 1px solid #1e293b;
        padding-top: 1rem;
        display: flex;
        flex-direction: column;
        gap: 0.75rem;
      }
      .portal-link {
        display: block;
        text-align: center;
        padding: 0.55rem;
        background: #1e293b;
        color: #38bdf8;
        border-radius: 8px;
        text-decoration: none;
        font-size: 0.8rem;
        font-weight: 600;
      }
      .portal-link:hover {
        background: #334155;
      }
      .user-box strong {
        display: block;
        font-size: 0.85rem;
      }
      .user-box small {
        color: #94a3b8;
        font-size: 0.75rem;
      }
      .content {
        padding: 2rem;
        max-width: 1400px;
        width: 100%;
        margin: 0 auto;
      }
      @media (max-width: 900px) {
        .admin-shell {
          grid-template-columns: 1fr;
        }
        .sidebar {
          padding: 1rem;
        }
      }
    `,
  ],
})
export class AppComponent {
  readonly auth = inject(AuthService);
  readonly clientPortalUrl = environment.clientPortalUrl;
}

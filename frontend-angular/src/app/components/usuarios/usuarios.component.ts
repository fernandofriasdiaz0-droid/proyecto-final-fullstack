import { ChangeDetectorRef, Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { AuthService } from '../../services/auth.service';
import { Usuario } from '../../models/medisys.model';

@Component({
  selector: 'app-usuarios',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="header-row">
      <div>
        <h1>Gestión de Usuarios y Roles</h1>
        <p class="subtitle">Control de acceso basado en roles (RBAC: <code>admin</code> y <code>cliente</code>)</p>
      </div>
      <button class="btn btn-secondary" (click)="cargar()">🔄 Refrescar</button>
    </div>

    @if (mensaje) {
      <div class="alert alert-success">{{ mensaje }}</div>
    }
    @if (error) {
      <div class="alert alert-error">{{ error }}</div>
    }

    <div class="card">
      <div class="table-wrap">
        <table>
          <thead>
            <tr>
              <th>Nombre</th>
              <th>Correo</th>
              <th>Teléfono</th>
              <th>Rol</th>
              <th>Estado</th>
              <th>Acciones</th>
            </tr>
          </thead>
          <tbody>
            @for (u of usuarios; track u._id) {
              <tr>
                <td><strong>{{ u.nombre }}</strong></td>
                <td>{{ u.email }}</td>
                <td>{{ u.telefono }}</td>
                <td>
                  <span class="badge" [ngClass]="u.rol === 'admin' ? 'badge-admin' : 'badge-cliente'">
                    {{ u.rol }}
                  </span>
                </td>
                <td>
                  <span class="badge" [ngClass]="u.activo ? 'badge-completada' : 'badge-cancelada'">
                    {{ u.activo ? 'Activo' : 'Inactivo' }}
                  </span>
                </td>
                <td class="actions-cell">
                  <button class="btn btn-secondary btn-sm" (click)="alternarRol(u)">
                    Cambiar a {{ u.rol === 'admin' ? 'cliente' : 'admin' }}
                  </button>
                </td>
              </tr>
            }
          </tbody>
        </table>
      </div>
    </div>
  `,
  styles: [
    `
      .header-row { display: flex; justify-content: space-between; align-items: center; margin-bottom: 1.25rem; }
      .subtitle { color: var(--muted); font-size: 0.9rem; }
      .actions-cell { display: flex; gap: 0.4rem; }
    `,
  ],
})
export class UsuariosComponent implements OnInit {
  private readonly auth = inject(AuthService);
  private readonly cdr = inject(ChangeDetectorRef);

  usuarios: Usuario[] = [];
  mensaje = '';
  error = '';

  ngOnInit(): void {
    this.cargar();
  }

  cargar(): void {
    this.auth.listarUsuarios().subscribe({
      next: (res) => {
        this.usuarios = res.data;
        this.cdr.markForCheck();
      },
      error: (err) => {
        this.error = err?.error?.message || 'Error al cargar usuarios.';
        this.cdr.markForCheck();
      },
    });
  }

  alternarRol(u: Usuario): void {
    const nuevoRol = u.rol === 'admin' ? 'cliente' : 'admin';
    this.auth.actualizarUsuario(u._id, { rol: nuevoRol }).subscribe({
      next: () => {
        u.rol = nuevoRol;
        this.mensaje = `Rol de ${u.nombre} cambiado a "${nuevoRol}".`;
      },
      error: (err) => (this.error = err?.error?.message || 'No se pudo actualizar el rol.'),
    });
  }
}

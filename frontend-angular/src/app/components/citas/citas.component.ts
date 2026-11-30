import { ChangeDetectorRef, Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { AdminApiService } from '../../services/admin-api.service';
import { Cita, Servicio } from '../../models/medisys.model';

@Component({
  selector: 'app-citas',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <div class="header-row">
      <div>
        <h1>Gestión de Citas y Reservas</h1>
        <p class="subtitle">Administra las reservas generadas desde el Portal de Clientes Next.js</p>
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
      <div class="filters">
        <input
          class="input"
          [(ngModel)]="filtroBuscar"
          (ngModelChange)="cargar()"
          placeholder="Buscar por código, paciente, correo o motivo..."
        />
        <select class="select" [(ngModel)]="filtroEstado" (ngModelChange)="cargar()">
          <option value="Todos">Todos los estados</option>
          @for (e of estados; track e) {
            <option [value]="e">{{ e }}</option>
          }
        </select>
      </div>

      <div class="table-wrap">
        <table>
          <thead>
            <tr>
              <th>Código</th>
              <th>Paciente / Cliente</th>
              <th>Servicio</th>
              <th>Fecha y Hora</th>
              <th>Total</th>
              <th>Estado</th>
              <th>Acciones</th>
            </tr>
          </thead>
          <tbody>
            @for (c of citas; track c._id) {
              <tr>
                <td><strong>{{ c.codigoReserva }}</strong></td>
                <td>
                  <div>{{ c.pacienteNombre }}</div>
                  <small style="color: var(--muted);">{{ c.pacienteEmail }}</small>
                </td>
                <td>{{ servicioNombre(c) }}</td>
                <td>{{ c.fecha }} · {{ c.hora }}</td>
                <td><strong>S/ {{ c.precioTotal | number : '1.2-2' }}</strong></td>
                <td>
                  <select class="select" style="width: auto; padding: 0.3rem 0.5rem;" [ngModel]="c.estado" (ngModelChange)="cambiarEstado(c, $event)">
                    @for (e of estados; track e) {
                      <option [value]="e">{{ e }}</option>
                    }
                  </select>
                </td>
                <td>
                  <button class="btn btn-danger btn-sm" (click)="eliminar(c)">Eliminar</button>
                </td>
              </tr>
            } @empty {
              <tr><td colspan="7" style="text-align: center; color: var(--muted);">No hay citas registradas.</td></tr>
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
      .filters { display: grid; grid-template-columns: 2fr 1fr; gap: 0.75rem; margin-bottom: 1rem; }
    `,
  ],
})
export class CitasComponent implements OnInit {
  private readonly api = inject(AdminApiService);
  private readonly cdr = inject(ChangeDetectorRef);

  citas: Cita[] = [];
  estados: Cita['estado'][] = ['Pendiente', 'Confirmada', 'En Atención', 'Completada', 'Cancelada'];
  filtroBuscar = '';
  filtroEstado = 'Todos';
  mensaje = '';
  error = '';

  ngOnInit(): void {
    this.cargar();
  }

  cargar(): void {
    this.api.listarCitas(this.filtroBuscar, this.filtroEstado).subscribe({
      next: (res) => {
        this.citas = res.data;
        this.cdr.markForCheck();
      },
      error: (err) => {
        this.error = err?.error?.message || 'Error al listar citas.';
        this.cdr.markForCheck();
      },
    });
  }

  servicioNombre(c: Cita): string {
    if (typeof c.servicioId === 'object' && c.servicioId) {
      return (c.servicioId as Servicio).nombre;
    }
    return 'Servicio médico';
  }

  cambiarEstado(c: Cita, nuevoEstado: Cita['estado']): void {
    this.api.actualizarCita(c._id, { estado: nuevoEstado }).subscribe({
      next: () => {
        c.estado = nuevoEstado;
        this.mensaje = `Estado de ${c.codigoReserva} actualizado a "${nuevoEstado}".`;
      },
      error: (err) => (this.error = err?.error?.message || 'Error al actualizar estado.'),
    });
  }

  eliminar(c: Cita): void {
    if (!confirm(`¿Eliminar permanentemente la cita ${c.codigoReserva}?`)) return;
    this.api.eliminarCita(c._id).subscribe({
      next: () => {
        this.mensaje = `Cita ${c.codigoReserva} eliminada.`;
        this.cargar();
      },
      error: (err) => (this.error = err?.error?.message || 'Error al eliminar cita.'),
    });
  }
}

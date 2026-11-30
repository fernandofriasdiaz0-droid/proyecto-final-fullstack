import { ChangeDetectorRef, Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { AdminApiService } from '../../services/admin-api.service';
import { Cita, DashboardResumen, Servicio } from '../../models/medisys.model';

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [CommonModule, RouterLink],
  template: `
    <div class="header-row">
      <div>
        <h1>Dashboard Administrativo</h1>
        <p class="subtitle">Resumen general de usuarios, servicios médicos, citas e ingresos en MongoDB</p>
      </div>
      <button class="btn btn-secondary" (click)="cargar()">🔄 Actualizar</button>
    </div>

    @if (error) {
      <div class="alert alert-error">{{ error }}</div>
    }

    @if (resumen) {
      <div class="kpi-grid">
        <div class="card kpi">
          <span>👥 Usuarios Registrados</span>
          <strong>{{ resumen.kpis.totalUsuarios }}</strong>
          <small>{{ resumen.kpis.totalClientes }} clientes activos</small>
        </div>
        <div class="card kpi">
          <span>🏥 Servicios Médicos</span>
          <strong>{{ resumen.kpis.totalServicios }}</strong>
          <small>{{ resumen.kpis.serviciosActivos }} disponibles</small>
        </div>
        <div class="card kpi">
          <span>📅 Citas / Reservas</span>
          <strong>{{ resumen.kpis.totalCitas }}</strong>
          <small>{{ resumen.kpis.citasPendientes }} pendientes · {{ resumen.kpis.citasConfirmadas }} confirmadas</small>
        </div>
        <div class="card kpi kpi-accent">
          <span>💰 Ingresos Estimados</span>
          <strong>S/ {{ resumen.kpis.ingresosTotales | number : '1.2-2' }}</strong>
          <small>Citas activas y completadas</small>
        </div>
      </div>

      <div class="two-col">
        <div class="card">
          <div class="section-head">
            <h2>Últimas Citas Registradas</h2>
            <a routerLink="/citas" class="btn btn-secondary btn-sm">Ver todas →</a>
          </div>
          <div class="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>Código</th>
                  <th>Paciente</th>
                  <th>Servicio</th>
                  <th>Fecha</th>
                  <th>Estado</th>
                </tr>
              </thead>
              <tbody>
                @for (cita of resumen.ultimasCitas; track cita._id) {
                  <tr>
                    <td><strong>{{ cita.codigoReserva }}</strong></td>
                    <td>{{ cita.pacienteNombre }}</td>
                    <td>{{ nombreServicio(cita) }}</td>
                    <td>{{ cita.fecha }} {{ cita.hora }}</td>
                    <td><span class="badge" [ngClass]="claseEstado(cita.estado)">{{ cita.estado }}</span></td>
                  </tr>
                }
              </tbody>
            </table>
          </div>
        </div>

        <div class="card">
          <h2>Distribución por Especialidad</h2>
          <div class="bars">
            @for (item of especialidades(); track item.nombre) {
              <div class="bar-row">
                <div class="bar-label">
                  <span>{{ item.nombre }}</span>
                  <strong>{{ item.cantidad }}</strong>
                </div>
                <div class="bar-track">
                  <div class="bar-fill" [style.width.%]="item.porcentaje"></div>
                </div>
              </div>
            }
          </div>
        </div>
      </div>
    } @else if (loading) {
      <div class="card">Cargando métricas desde MongoDB...</div>
    }
  `,
  styles: [
    `
      .header-row {
        display: flex;
        justify-content: space-between;
        align-items: center;
        margin-bottom: 1.5rem;
        gap: 1rem;
      }
      .subtitle {
        color: var(--muted);
        font-size: 0.9rem;
      }
      .kpi-grid {
        display: grid;
        grid-template-columns: repeat(auto-fit, minmax(220px, 1fr));
        gap: 1rem;
        margin-bottom: 1.5rem;
      }
      .kpi span {
        color: var(--muted);
        font-size: 0.85rem;
        font-weight: 600;
      }
      .kpi strong {
        display: block;
        font-size: 2rem;
        margin: 0.35rem 0;
      }
      .kpi small {
        color: var(--muted);
        font-size: 0.8rem;
      }
      .kpi-accent {
        background: linear-gradient(135deg, #2563eb, #0284c7);
        color: #fff;
        border: none;
      }
      .kpi-accent span,
      .kpi-accent small {
        color: #e0f2fe;
      }
      .two-col {
        display: grid;
        grid-template-columns: 2fr 1fr;
        gap: 1.25rem;
      }
      .section-head {
        display: flex;
        justify-content: space-between;
        align-items: center;
        margin-bottom: 1rem;
      }
      h2 {
        font-size: 1.1rem;
      }
      .bars {
        display: flex;
        flex-direction: column;
        gap: 0.9rem;
        margin-top: 1rem;
      }
      .bar-label {
        display: flex;
        justify-content: space-between;
        font-size: 0.85rem;
        margin-bottom: 0.3rem;
      }
      .bar-track {
        height: 8px;
        background: #e2e8f0;
        border-radius: 999px;
        overflow: hidden;
      }
      .bar-fill {
        height: 100%;
        background: var(--primary);
        border-radius: 999px;
      }
      @media (max-width: 1000px) {
        .two-col {
          grid-template-columns: 1fr;
        }
      }
    `,
  ],
})
export class DashboardComponent implements OnInit {
  private readonly api = inject(AdminApiService);
  private readonly cdr = inject(ChangeDetectorRef);

  resumen: DashboardResumen | null = null;
  loading = true;
  error = '';

  ngOnInit(): void {
    this.cargar();
  }

  cargar(): void {
    this.loading = true;
    this.error = '';
    this.api.obtenerDashboard().subscribe({
      next: (res) => {
        this.resumen = res.data;
        this.loading = false;
        this.cdr.markForCheck();
      },
      error: (err) => {
        this.error = err?.error?.message || 'Error al cargar el dashboard.';
        this.loading = false;
        this.cdr.markForCheck();
      },
    });
  }

  nombreServicio(cita: Cita): string {
    if (typeof cita.servicioId === 'object' && cita.servicioId) {
      return (cita.servicioId as Servicio).nombre;
    }
    return 'Servicio médico';
  }

  especialidades(): { nombre: string; cantidad: number; porcentaje: number }[] {
    if (!this.resumen) return [];
    const entries = Object.entries(this.resumen.citasPorEspecialidad);
    const total = Math.max(this.resumen.kpis.totalCitas, 1);
    return entries.map(([nombre, cantidad]) => ({
      nombre,
      cantidad,
      porcentaje: Math.round((cantidad / total) * 100),
    }));
  }

  claseEstado(estado: string): string {
    switch (estado) {
      case 'Pendiente': return 'badge-pendiente';
      case 'Confirmada': return 'badge-confirmada';
      case 'En Atención': return 'badge-atencion';
      case 'Completada': return 'badge-completada';
      default: return 'badge-cancelada';
    }
  }
}

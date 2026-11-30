import { ChangeDetectorRef, Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormsModule, ReactiveFormsModule, Validators } from '@angular/forms';
import { AdminApiService } from '../../services/admin-api.service';
import { Servicio } from '../../models/medisys.model';

@Component({
  selector: 'app-servicios',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, FormsModule],
  template: `
    <div class="header-row">
      <div>
        <h1>Gestión de Servicios Médicos</h1>
        <p class="subtitle">CRUD completo almacenado en MongoDB (colección <code>servicios</code>)</p>
      </div>
      <button class="btn btn-primary" (click)="abrirNuevo()">+ Nuevo Servicio</button>
    </div>

    @if (mensaje) {
      <div class="alert alert-success">{{ mensaje }}</div>
    }
    @if (error) {
      <div class="alert alert-error">{{ error }}</div>
    }

    @if (mostrarFormulario) {
      <div class="card form-card">
        <h2>{{ editandoId ? 'Editar Servicio Médico' : 'Registrar Nuevo Servicio Médico' }}</h2>
        <form [formGroup]="form" (ngSubmit)="guardar()">
          <div class="form-grid">
            <div>
              <label>Nombre del Servicio *</label>
              <input class="input" formControlName="nombre" placeholder="Ej. Consulta de Cardiología" />
            </div>
            <div>
              <label>Especialidad *</label>
              <select class="select" formControlName="especialidad">
                @for (esp of especialidades; track esp) {
                  <option [value]="esp">{{ esp }}</option>
                }
              </select>
            </div>
            <div>
              <label>Médico Responsable *</label>
              <input class="input" formControlName="medico" placeholder="Dr. / Dra." />
            </div>
            <div>
              <label>Precio (S/) *</label>
              <input type="number" class="input" formControlName="precio" min="0" />
            </div>
            <div>
              <label>Duración (minutos) *</label>
              <input type="number" class="input" formControlName="duracionMin" min="10" max="240" />
            </div>
            <div>
              <label>Ícono</label>
              <input class="input" formControlName="icono" placeholder="🩺" />
            </div>
          </div>

          <div style="margin-top: 0.75rem;">
            <label>Descripción *</label>
            <textarea class="textarea" rows="2" formControlName="descripcion"></textarea>
          </div>

          <div class="checks">
            <label><input type="checkbox" formControlName="disponible" /> Disponible para clientes</label>
            <label><input type="checkbox" formControlName="destacado" /> Destacado en portada Next.js</label>
          </div>

          <div class="form-actions">
            <button type="submit" class="btn btn-primary" [disabled]="form.invalid || guardando">
              {{ guardando ? 'Guardando...' : editandoId ? 'Guardar Cambios' : 'Crear Servicio' }}
            </button>
            <button type="button" class="btn btn-secondary" (click)="cancelar()">Cancelar</button>
          </div>
        </form>
      </div>
    }

    <div class="card">
      <div class="filters">
        <input
          class="input"
          [(ngModel)]="filtroBuscar"
          (ngModelChange)="cargar()"
          placeholder="Buscar por nombre, médico o especialidad..."
        />
        <select class="select" [(ngModel)]="filtroEspecialidad" (ngModelChange)="cargar()">
          <option value="Todas">Todas las especialidades</option>
          @for (esp of especialidades; track esp) {
            <option [value]="esp">{{ esp }}</option>
          }
        </select>
      </div>

      <div class="table-wrap">
        <table>
          <thead>
            <tr>
              <th>Servicio</th>
              <th>Especialidad</th>
              <th>Médico</th>
              <th>Precio</th>
              <th>Duración</th>
              <th>Estado</th>
              <th>Acciones</th>
            </tr>
          </thead>
          <tbody>
            @for (s of servicios; track s._id) {
              <tr>
                <td><strong>{{ s.icono }} {{ s.nombre }}</strong></td>
                <td>{{ s.especialidad }}</td>
                <td>{{ s.medico }}</td>
                <td><strong>S/ {{ s.precio | number : '1.2-2' }}</strong></td>
                <td>{{ s.duracionMin }} min</td>
                <td>
                  <span class="badge" [ngClass]="s.disponible ? 'badge-completada' : 'badge-cancelada'">
                    {{ s.disponible ? 'Disponible' : 'Inactivo' }}
                  </span>
                </td>
                <td class="actions-cell">
                  <button class="btn btn-secondary btn-sm" (click)="editar(s)">Editar</button>
                  <button class="btn btn-danger btn-sm" (click)="eliminar(s)">Eliminar</button>
                </td>
              </tr>
            } @empty {
              <tr><td colspan="7" style="text-align: center; color: var(--muted);">No se encontraron servicios.</td></tr>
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
      .form-card { margin-bottom: 1.25rem; }
      .form-card h2 { font-size: 1.1rem; margin-bottom: 1rem; }
      .form-grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(220px, 1fr)); gap: 0.75rem; }
      label { display: block; font-size: 0.8rem; font-weight: 600; margin-bottom: 0.3rem; }
      .checks { display: flex; gap: 1.5rem; margin: 0.9rem 0; }
      .checks label { display: flex; align-items: center; gap: 0.4rem; font-weight: 500; }
      .form-actions { display: flex; gap: 0.5rem; }
      .filters { display: grid; grid-template-columns: 2fr 1fr; gap: 0.75rem; margin-bottom: 1rem; }
      .actions-cell { display: flex; gap: 0.4rem; }
    `,
  ],
})
export class ServiciosComponent implements OnInit {
  private readonly api = inject(AdminApiService);
  private readonly fb = inject(FormBuilder);
  private readonly cdr = inject(ChangeDetectorRef);

  servicios: Servicio[] = [];
  especialidades = [
    'Cardiología',
    'Dermatología',
    'Pediatría',
    'Medicina General',
    'Odontología',
    'Traumatología',
    'Ginecología',
    'Neurología',
  ];

  filtroBuscar = '';
  filtroEspecialidad = 'Todas';
  mostrarFormulario = false;
  editandoId: string | null = null;
  guardando = false;
  mensaje = '';
  error = '';

  form = this.fb.nonNullable.group({
    nombre: ['', [Validators.required, Validators.minLength(3)]],
    especialidad: ['Medicina General', Validators.required],
    medico: ['', Validators.required],
    precio: [100, [Validators.required, Validators.min(0)]],
    duracionMin: [30, [Validators.required, Validators.min(10)]],
    icono: ['🩺'],
    descripcion: ['', [Validators.required, Validators.minLength(10)]],
    disponible: [true],
    destacado: [false],
  });

  ngOnInit(): void {
    this.cargar();
  }

  cargar(): void {
    this.api.listarServicios(this.filtroBuscar, this.filtroEspecialidad).subscribe({
      next: (res) => {
        this.servicios = res.data;
        this.cdr.markForCheck();
      },
      error: (err) => {
        this.error = err?.error?.message || 'Error al cargar servicios.';
        this.cdr.markForCheck();
      },
    });
  }

  abrirNuevo(): void {
    this.editandoId = null;
    this.form.reset({
      nombre: '',
      especialidad: 'Medicina General',
      medico: '',
      precio: 100,
      duracionMin: 30,
      icono: '🩺',
      descripcion: '',
      disponible: true,
      destacado: false,
    });
    this.mostrarFormulario = true;
  }

  editar(s: Servicio): void {
    this.editandoId = s._id;
    this.form.patchValue(s);
    this.mostrarFormulario = true;
  }

  cancelar(): void {
    this.mostrarFormulario = false;
    this.editandoId = null;
  }

  guardar(): void {
    if (this.form.invalid) return;
    this.guardando = true;
    this.mensaje = '';
    this.error = '';

    const data = this.form.getRawValue();
    const obs = this.editandoId
      ? this.api.actualizarServicio(this.editandoId, data)
      : this.api.crearServicio(data);

    obs.subscribe({
      next: (res) => {
        this.guardando = false;
        this.mensaje = res.message || 'Operación realizada con éxito.';
        this.mostrarFormulario = false;
        this.editandoId = null;
        this.cargar();
      },
      error: (err) => {
        this.guardando = false;
        this.error = err?.error?.message || 'Error al guardar el servicio.';
      },
    });
  }

  eliminar(s: Servicio): void {
    if (!confirm(`¿Eliminar el servicio "${s.nombre}"?`)) return;
    this.api.eliminarServicio(s._id).subscribe({
      next: () => {
        this.mensaje = `Servicio "${s.nombre}" eliminado.`;
        this.cargar();
      },
      error: (err) => (this.error = err?.error?.message || 'No se pudo eliminar.'),
    });
  }
}

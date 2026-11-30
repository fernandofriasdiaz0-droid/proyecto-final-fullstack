export type RolUsuario = 'admin' | 'cliente';

export interface Usuario {
  _id: string;
  nombre: string;
  email: string;
  telefono: string;
  rol: RolUsuario;
  activo: boolean;
  ultimoAcceso?: string;
  createdAt?: string;
}

export interface Servicio {
  _id: string;
  nombre: string;
  descripcion: string;
  especialidad: string;
  medico: string;
  precio: number;
  duracionMin: number;
  disponible: boolean;
  destacado: boolean;
  icono: string;
  createdAt?: string;
}

export interface Cita {
  _id: string;
  codigoReserva: string;
  usuarioId: Usuario | string;
  servicioId: Servicio | string;
  pacienteNombre: string;
  pacienteEmail: string;
  pacienteTelefono: string;
  fecha: string;
  hora: string;
  motivo: string;
  notas?: string;
  precioTotal: number;
  estado: 'Pendiente' | 'Confirmada' | 'En Atención' | 'Completada' | 'Cancelada';
  prioridad: 'Normal' | 'Alta' | 'Urgente';
  createdAt?: string;
}

export interface DashboardResumen {
  kpis: {
    totalUsuarios: number;
    totalClientes: number;
    totalServicios: number;
    serviciosActivos: number;
    totalCitas: number;
    citasPendientes: number;
    citasConfirmadas: number;
    citasCompletadas: number;
    ingresosTotales: number;
  };
  citasPorEstado: Record<string, number>;
  citasPorEspecialidad: Record<string, number>;
  ultimasCitas: Cita[];
}

export interface ApiResponse<T> {
  success: boolean;
  message?: string;
  total?: number;
  data: T;
}

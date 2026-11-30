export interface Usuario {
  _id: string;
  nombre: string;
  email: string;
  telefono: string;
  rol: 'admin' | 'cliente';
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
}

export interface Cita {
  _id: string;
  codigoReserva: string;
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

export interface ApiResponse<T> {
  success: boolean;
  message?: string;
  total?: number;
  data: T;
}

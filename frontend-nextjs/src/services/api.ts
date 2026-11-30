import { ApiResponse, Cita, Servicio, Usuario } from './types';

export const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:4000/api';

function getToken(): string | null {
  if (typeof window === 'undefined') return null;
  return localStorage.getItem('medisys_client_token');
}

async function request<T>(endpoint: string, options: RequestInit = {}): Promise<ApiResponse<T>> {
  const token = getToken();
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
    ...(options.headers as Record<string, string>),
  };

  if (token) {
    headers['Authorization'] = `Bearer ${token}`;
  }

  const res = await fetch(`${API_URL}${endpoint}`, {
    ...options,
    headers,
    cache: 'no-store',
  });

  const json = await res.json().catch(() => ({ success: false, message: 'Respuesta inválida del servidor' }));
  if (!res.ok) {
    throw new Error(json.message || `Error HTTP ${res.status}`);
  }
  return json as ApiResponse<T>;
}

export const apiService = {
  login: (email: string, password: string) =>
    request<{ token: string; usuario: Usuario }>('/auth/login', {
      method: 'POST',
      body: JSON.stringify({ email, password }),
    }),

  register: (payload: { nombre: string; email: string; password: string; telefono: string }) =>
    request<{ token: string; usuario: Usuario }>('/auth/register', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),

  getServicios: (buscar = '', especialidad = 'Todas') => {
    const params = new URLSearchParams();
    params.set('disponible', 'true');
    if (buscar.trim()) params.set('buscar', buscar.trim());
    if (especialidad && especialidad !== 'Todas') params.set('especialidad', especialidad);
    return request<Servicio[]>(`/servicios?${params.toString()}`);
  },

  getServicioById: (id: string) => request<Servicio>(`/servicios/${id}`),

  getMisCitas: () => request<Cita[]>('/citas/mis-citas'),

  crearCita: (payload: {
    servicioId: string;
    pacienteNombre: string;
    pacienteEmail: string;
    pacienteTelefono: string;
    fecha: string;
    hora: string;
    motivo: string;
    prioridad?: string;
  }) =>
    request<Cita>('/citas', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),

  cancelarCita: (id: string) =>
    request<Cita>(`/citas/${id}`, {
      method: 'PUT',
      body: JSON.stringify({ estado: 'Cancelada' }),
    }),
};

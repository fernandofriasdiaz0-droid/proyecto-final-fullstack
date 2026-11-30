import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../environments/environment';
import { ApiResponse, Cita, DashboardResumen, Servicio } from '../models/medisys.model';

@Injectable({ providedIn: 'root' })
export class AdminApiService {
  private readonly http = inject(HttpClient);
  private readonly api = environment.apiUrl;

  obtenerDashboard(): Observable<ApiResponse<DashboardResumen>> {
    return this.http.get<ApiResponse<DashboardResumen>>(`${this.api}/dashboard/resumen`);
  }

  // --- SERVICIOS MÉDICOS (CRUD) ---
  listarServicios(buscar = '', especialidad = 'Todas'): Observable<ApiResponse<Servicio[]>> {
    let params = new HttpParams();
    if (buscar.trim()) params = params.set('buscar', buscar.trim());
    if (especialidad && especialidad !== 'Todas') params = params.set('especialidad', especialidad);
    return this.http.get<ApiResponse<Servicio[]>>(`${this.api}/servicios`, { params });
  }

  crearServicio(data: Partial<Servicio>): Observable<ApiResponse<Servicio>> {
    return this.http.post<ApiResponse<Servicio>>(`${this.api}/servicios`, data);
  }

  actualizarServicio(id: string, data: Partial<Servicio>): Observable<ApiResponse<Servicio>> {
    return this.http.put<ApiResponse<Servicio>>(`${this.api}/servicios/${id}`, data);
  }

  eliminarServicio(id: string): Observable<ApiResponse<Servicio>> {
    return this.http.delete<ApiResponse<Servicio>>(`${this.api}/servicios/${id}`);
  }

  // --- CITAS / PEDIDOS (CRUD) ---
  listarCitas(buscar = '', estado = 'Todos'): Observable<ApiResponse<Cita[]>> {
    let params = new HttpParams();
    if (buscar.trim()) params = params.set('buscar', buscar.trim());
    if (estado && estado !== 'Todos') params = params.set('estado', estado);
    return this.http.get<ApiResponse<Cita[]>>(`${this.api}/citas`, { params });
  }

  actualizarCita(id: string, data: Partial<Cita>): Observable<ApiResponse<Cita>> {
    return this.http.put<ApiResponse<Cita>>(`${this.api}/citas/${id}`, data);
  }

  eliminarCita(id: string): Observable<ApiResponse<Cita>> {
    return this.http.delete<ApiResponse<Cita>>(`${this.api}/citas/${id}`);
  }
}

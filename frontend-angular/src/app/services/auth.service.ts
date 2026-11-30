import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Router } from '@angular/router';
import { BehaviorSubject, Observable, tap } from 'rxjs';
import { environment } from '../../environments/environment';
import { ApiResponse, Usuario } from '../models/medisys.model';

interface AuthPayload {
  token: string;
  usuario: Usuario;
}

@Injectable({ providedIn: 'root' })
export class AuthService {
  private readonly http = inject(HttpClient);
  private readonly router = inject(Router);
  private readonly TOKEN_KEY = 'medisys_admin_token';
  private readonly USER_KEY = 'medisys_admin_user';

  private readonly usuarioSubject = new BehaviorSubject<Usuario | null>(this.leerUsuarioStorage());
  readonly usuario$ = this.usuarioSubject.asObservable();

  private leerUsuarioStorage(): Usuario | null {
    try {
      const raw = localStorage.getItem(this.USER_KEY);
      return raw ? (JSON.parse(raw) as Usuario) : null;
    } catch {
      return null;
    }
  }

  get token(): string | null {
    return localStorage.getItem(this.TOKEN_KEY);
  }

  get usuarioActual(): Usuario | null {
    return this.usuarioSubject.value;
  }

  get estaAutenticado(): boolean {
    return !!this.token && !!this.usuarioActual;
  }

  get esAdmin(): boolean {
    return this.usuarioActual?.rol === 'admin';
  }

  login(email: string, password: string): Observable<ApiResponse<AuthPayload>> {
    return this.http
      .post<ApiResponse<AuthPayload>>(`${environment.apiUrl}/auth/login`, { email, password })
      .pipe(
        tap((res) => {
          if (res.success && res.data?.token) {
            localStorage.setItem(this.TOKEN_KEY, res.data.token);
            localStorage.setItem(this.USER_KEY, JSON.stringify(res.data.usuario));
            this.usuarioSubject.next(res.data.usuario);
          }
        })
      );
  }

  listarUsuarios(): Observable<ApiResponse<Usuario[]>> {
    return this.http.get<ApiResponse<Usuario[]>>(`${environment.apiUrl}/auth/usuarios`);
  }

  actualizarUsuario(id: string, payload: Partial<Pick<Usuario, 'rol' | 'activo'>>): Observable<ApiResponse<Usuario>> {
    return this.http.patch<ApiResponse<Usuario>>(`${environment.apiUrl}/auth/usuarios/${id}`, payload);
  }

  logout(): void {
    localStorage.removeItem(this.TOKEN_KEY);
    localStorage.removeItem(this.USER_KEY);
    this.usuarioSubject.next(null);
    this.router.navigate(['/login']);
  }
}

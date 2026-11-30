'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useAuth } from '../context/AuthContext';

export function Navbar() {
  const { usuario, logout } = useAuth();
  const router = useRouter();
  const adminUrl = process.env.NEXT_PUBLIC_ADMIN_URL || 'http://localhost:4200';

  const handleLogout = () => {
    logout();
    router.push('/');
  };

  return (
    <header className="navbar">
      <div className="container navbar-inner">
        <Link href="/" className="brand">
          <span>🩺</span>
          <span>Medisys Salud</span>
        </Link>

        <nav className="nav-links">
          <Link href="/" className="nav-link">
            Catálogo de Servicios
          </Link>
          <Link href="/reservar" className="nav-link">
            Reservar Cita
          </Link>
          {usuario && (
            <Link href="/mis-citas" className="nav-link">
              Mis Citas
            </Link>
          )}
          <a href={adminUrl} target="_blank" rel="noopener noreferrer" className="nav-link">
            Panel Admin ↗
          </a>

          {usuario ? (
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem' }}>
              <span className="badge badge-teal">{usuario.nombre.split(' ')[0]}</span>
              <button onClick={handleLogout} className="btn btn-outline" style={{ padding: '0.4rem 0.75rem' }}>
                Salir
              </button>
            </div>
          ) : (
            <div style={{ display: 'flex', gap: '0.5rem' }}>
              <Link href="/login" className="btn btn-outline">
                Ingresar
              </Link>
              <Link href="/registro" className="btn btn-primary">
                Crear Cuenta
              </Link>
            </div>
          )}
        </nav>
      </div>
    </header>
  );
}

import type { Metadata } from 'next';
import './globals.css';
import { AuthProvider } from '../context/AuthContext';
import { Navbar } from '../components/Navbar';

export const metadata: Metadata = {
  title: 'Medisys Salud — Plataforma de Reservas y Servicios Médicos (Next.js)',
  description:
    'Consulta especialidades médicas, reserva citas en línea y revisa tu historial de atención con Medisys.',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="es">
      <body>
        <AuthProvider>
          <Navbar />
          <main>{children}</main>
          <footer className="footer">
            <div className="container">
              <strong>Medisys v4.0</strong> — Plataforma Full Stack (Next.js + Angular + Express + MongoDB) · Jose Fernando Frias Diaz
            </div>
          </footer>
        </AuthProvider>
      </body>
    </html>
  );
}

'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useAuth } from '../../context/AuthContext';
import { apiService } from '../../services/api';
import { Cita, Servicio } from '../../services/types';

const estadoBadge = (estado: string) => {
  switch (estado) {
    case 'Pendiente': return 'badge-pendiente';
    case 'Confirmada': return 'badge-confirmada';
    case 'En Atención': return 'badge-atencion';
    case 'Completada': return 'badge-completada';
    default: return 'badge-cancelada';
  }
};

export default function MisCitasPage() {
  const { usuario, loading: authLoading } = useAuth();
  const [citas, setCitas] = useState<Cita[]>([]);
  const [detalleCita, setDetalleCita] = useState<Cita | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const cargar = async () => {
    setLoading(true);
    setError('');
    try {
      const res = await apiService.getMisCitas();
      setCitas(res.data);
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Error al obtener tu historial.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (!authLoading && usuario) {
      cargar();
    } else if (!authLoading) {
      setLoading(false);
    }
  }, [authLoading, usuario]);

  const handleCancelar = async (id: string) => {
    if (!confirm('¿Deseas cancelar esta cita médica?')) return;
    try {
      await apiService.cancelarCita(id);
      if (detalleCita?._id === id) setDetalleCita(null);
      cargar();
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'No se pudo cancelar la cita.');
    }
  };

  if (!authLoading && !usuario) {
    return (
      <div className="container" style={{ paddingTop: '2.5rem', maxWidth: '600px' }}>
        <div className="card" style={{ textAlign: 'center', padding: '2rem' }}>
          <h2>Inicia sesión para ver tu historial</h2>
          <p style={{ color: 'var(--muted)', margin: '0.75rem 0 1.25rem' }}>
            Aquí podrás consultar el estado y detalle de todas tus citas reservadas.
          </p>
          <Link href="/login" className="btn btn-primary">
            Ir a Iniciar Sesión
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="container" style={{ paddingTop: '2rem' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem' }}>
        <div>
          <h1>Mi Historial de Citas</h1>
          <p style={{ color: 'var(--muted)' }}>Consulta el detalle y estado actualizado de tus operaciones</p>
        </div>
        <Link href="/reservar" className="btn btn-primary">
          + Nueva Reserva
        </Link>
      </div>

      {error && <div className="alert alert-error">{error}</div>}

      {detalleCita && (
        <div className="card" style={{ marginBottom: '1.5rem', border: '2px solid var(--primary)', background: '#f0fdfa' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.75rem' }}>
            <h3>📄 Detalle de Reserva: {detalleCita.codigoReserva}</h3>
            <button className="btn btn-outline" onClick={() => setDetalleCita(null)}>Cerrar ✕</button>
          </div>
          <p><strong>Paciente:</strong> {detalleCita.pacienteNombre} ({detalleCita.pacienteEmail} · {detalleCita.pacienteTelefono})</p>
          <p><strong>Fecha y Hora:</strong> {detalleCita.fecha} a las {detalleCita.hora}</p>
          <p><strong>Prioridad:</strong> {detalleCita.prioridad} · <strong>Estado:</strong> {detalleCita.estado}</p>
          <p><strong>Motivo clínico:</strong> {detalleCita.motivo}</p>
          <p><strong>Importe Total:</strong> S/ {detalleCita.precioTotal.toFixed(2)}</p>
        </div>
      )}

      {loading ? (
        <div className="card">Cargando tus citas desde MongoDB...</div>
      ) : citas.length === 0 ? (
        <div className="card" style={{ textAlign: 'center', padding: '2.5rem' }}>
          <p style={{ color: 'var(--muted)', marginBottom: '1rem' }}>Aún no tienes citas registradas.</p>
          <Link href="/" className="btn btn-primary">
            Explorar Servicios Médicos
          </Link>
        </div>
      ) : (
        <div style={{ display: 'grid', gap: '1rem' }}>
          {citas.map((c) => {
            const serv = typeof c.servicioId === 'object' ? (c.servicioId as Servicio) : null;
            return (
              <article key={c._id} className="card" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '1rem' }}>
                <div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem', marginBottom: '0.35rem' }}>
                    <strong>{c.codigoReserva}</strong>
                    <span className={`badge ${estadoBadge(c.estado)}`}>{c.estado}</span>
                  </div>
                  <h3 style={{ fontSize: '1.05rem', marginBottom: '0.25rem' }}>
                    {serv ? `${serv.icono || '🩺'} ${serv.nombre}` : 'Servicio Médico'}
                  </h3>
                  <p style={{ fontSize: '0.88rem', color: 'var(--muted)' }}>
                    📅 {c.fecha} · ⏰ {c.hora} {serv ? `· 👨‍⚕️ ${serv.medico}` : ''}
                  </p>
                  <p style={{ fontSize: '0.86rem', marginTop: '0.35rem' }}>
                    <strong>Motivo:</strong> {c.motivo}
                  </p>
                </div>

                <div style={{ textAlign: 'right' }}>
                  <div style={{ fontSize: '1.2rem', fontWeight: 800, color: 'var(--primary)', marginBottom: '0.5rem' }}>
                    S/ {c.precioTotal.toFixed(2)}
                  </div>
                  <div style={{ display: 'flex', gap: '0.5rem', justifyContent: 'flex-end' }}>
                    <button onClick={() => setDetalleCita(c)} className="btn btn-outline" style={{ padding: '0.4rem 0.75rem', fontSize: '0.82rem' }}>
                      Ver detalle
                    </button>
                    {(c.estado === 'Pendiente' || c.estado === 'Confirmada') && (
                      <button onClick={() => handleCancelar(c._id)} className="btn btn-danger" style={{ padding: '0.4rem 0.75rem', fontSize: '0.82rem' }}>
                        Cancelar
                      </button>
                    )}
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}

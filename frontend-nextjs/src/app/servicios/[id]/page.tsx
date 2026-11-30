'use client';

import { useEffect, useState } from 'react';
import { useParams } from 'next/navigation';
import Link from 'next/link';
import { apiService } from '../../../services/api';
import { Servicio } from '../../../services/types';

export default function ServicioDetallePage() {
  const params = useParams<{ id: string }>();
  const [servicio, setServicio] = useState<Servicio | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!params?.id) return;
    apiService
      .getServicioById(params.id)
      .then((res) => setServicio(res.data))
      .catch((err: unknown) => setError(err instanceof Error ? err.message : 'Servicio no encontrado'))
      .finally(() => setLoading(false));
  }, [params?.id]);

  return (
    <div className="container" style={{ paddingTop: '2.5rem', maxWidth: '760px' }}>
      <Link href="/" style={{ color: 'var(--primary)', fontWeight: 600, display: 'inline-block', marginBottom: '1rem' }}>
        ← Volver al catálogo
      </Link>

      {loading ? (
        <div className="card">Cargando detalle del servicio...</div>
      ) : error || !servicio ? (
        <div className="alert alert-error">{error || 'Servicio no encontrado'}</div>
      ) : (
        <div className="card" style={{ padding: '2rem' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
            <span style={{ fontSize: '3rem' }}>{servicio.icono || '🩺'}</span>
            <span className="badge badge-teal">{servicio.especialidad}</span>
          </div>
          <h1 style={{ fontSize: '1.75rem', marginBottom: '0.5rem' }}>{servicio.nombre}</h1>
          <p style={{ color: 'var(--muted)', marginBottom: '1.5rem', fontSize: '1rem' }}>{servicio.descripcion}</p>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: '1rem', padding: '1rem', background: '#f8fafc', borderRadius: '12px', marginBottom: '1.5rem' }}>
            <div>
              <small style={{ color: 'var(--muted)', display: 'block' }}>Especialista a cargo</small>
              <strong>👨‍⚕️ {servicio.medico}</strong>
            </div>
            <div>
              <small style={{ color: 'var(--muted)', display: 'block' }}>Duración estimada</small>
              <strong>⏱️ {servicio.duracionMin} minutos</strong>
            </div>
            <div>
              <small style={{ color: 'var(--muted)', display: 'block' }}>Costo de consulta</small>
              <strong style={{ color: 'var(--primary)', fontSize: '1.2rem' }}>S/ {servicio.precio.toFixed(2)}</strong>
            </div>
          </div>

          <Link href={`/reservar?servicioId=${servicio._id}`} className="btn btn-primary" style={{ width: '100%' }}>
            📅 Reservar este Servicio Ahora
          </Link>
        </div>
      )}
    </div>
  );
}

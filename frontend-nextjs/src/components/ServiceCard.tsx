import Link from 'next/link';
import { Servicio } from '../services/types';

export function ServiceCard({ servicio }: { servicio: Servicio }) {
  return (
    <article className="card" style={{ display: 'flex', flexDirection: 'column', justifyContent: 'space-between', gap: '1rem' }}>
      <div>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.75rem' }}>
          <span style={{ fontSize: '2rem' }}>{servicio.icono || '🩺'}</span>
          <span className="badge badge-teal">{servicio.especialidad}</span>
        </div>
        <h3 style={{ fontSize: '1.1rem', marginBottom: '0.4rem' }}>{servicio.nombre}</h3>
        <p style={{ color: 'var(--muted)', fontSize: '0.88rem', marginBottom: '0.75rem' }}>
          {servicio.descripcion}
        </p>
        <div style={{ fontSize: '0.85rem', color: 'var(--muted)' }}>
          👨‍⚕️ <strong>{servicio.medico}</strong> · ⏱️ {servicio.duracionMin} min
        </div>
      </div>

      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', paddingTop: '0.75rem', borderTop: '1px solid var(--border)', gap: '0.5rem' }}>
        <div>
          <small style={{ color: 'var(--muted)', display: 'block', fontSize: '0.75rem' }}>Tarifa consulta</small>
          <strong style={{ fontSize: '1.2rem', color: 'var(--primary)' }}>S/ {servicio.precio.toFixed(2)}</strong>
        </div>
        <div style={{ display: 'flex', gap: '0.4rem' }}>
          <Link href={`/servicios/${servicio._id}`} className="btn btn-outline" style={{ padding: '0.5rem 0.75rem', fontSize: '0.82rem' }}>
            Detalle
          </Link>
          <Link href={`/reservar?servicioId=${servicio._id}`} className="btn btn-primary" style={{ padding: '0.5rem 0.85rem', fontSize: '0.82rem' }}>
            Reservar →
          </Link>
        </div>
      </div>
    </article>
  );
}

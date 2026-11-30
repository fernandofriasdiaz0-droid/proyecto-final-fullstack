'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { apiService } from '../services/api';
import { Servicio } from '../services/types';
import { ServiceCard } from '../components/ServiceCard';

const ESPECIALIDADES = [
  'Todas',
  'Cardiología',
  'Medicina General',
  'Dermatología',
  'Pediatría',
  'Odontología',
  'Traumatología',
  'Ginecología',
  'Neurología',
];

export default function HomePage() {
  const [servicios, setServicios] = useState<Servicio[]>([]);
  const [buscar, setBuscar] = useState('');
  const [especialidad, setEspecialidad] = useState('Todas');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;
    const cargar = async () => {
      setLoading(true);
      setError('');
      try {
        const res = await apiService.getServicios(buscar, especialidad);
        if (active) setServicios(res.data);
      } catch (err: unknown) {
        if (active) setError(err instanceof Error ? err.message : 'No se pudieron cargar los servicios.');
      } finally {
        if (active) setLoading(false);
      }
    };
    cargar();
    return () => {
      active = false;
    };
  }, [buscar, especialidad]);

  return (
    <>
      <section className="hero">
        <div className="container">
          <h1>Tu salud en línea, sin colas ni esperas</h1>
          <p>
            Explora nuestro catálogo de especialidades médicas, elige el horario que prefieras y gestiona el
            historial de tus reservas en tiempo real.
          </p>
          <div style={{ display: 'flex', gap: '0.75rem', flexWrap: 'wrap' }}>
            <Link href="/reservar" className="btn" style={{ background: '#ffffff', color: '#0f766e' }}>
              📅 Agendar una Cita Ahora
            </Link>
            <Link href="/mis-citas" className="btn" style={{ background: 'rgba(255,255,255,0.16)', color: '#fff' }}>
              📋 Ver Mi Historial de Citas
            </Link>
          </div>
        </div>
      </section>

      <section className="container">
        <div className="card" style={{ marginBottom: '1.5rem' }}>
          <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr', gap: '0.75rem' }}>
            <input
              className="input"
              placeholder="Buscar servicio, médico o especialidad..."
              value={buscar}
              onChange={(e) => setBuscar(e.target.value)}
            />
            <select className="select" value={especialidad} onChange={(e) => setEspecialidad(e.target.value)}>
              {ESPECIALIDADES.map((esp) => (
                <option key={esp} value={esp}>
                  {esp === 'Todas' ? 'Todas las especialidades' : esp}
                </option>
              ))}
            </select>
          </div>
        </div>

        {error && <div className="alert alert-error">{error}</div>}

        {loading ? (
          <div className="card">Cargando catálogo de servicios médicos desde MongoDB...</div>
        ) : servicios.length === 0 ? (
          <div className="card">No se encontraron servicios con esos filtros.</div>
        ) : (
          <div className="grid-3">
            {servicios.map((s) => (
              <ServiceCard key={s._id} servicio={s} />
            ))}
          </div>
        )}
      </section>
    </>
  );
}

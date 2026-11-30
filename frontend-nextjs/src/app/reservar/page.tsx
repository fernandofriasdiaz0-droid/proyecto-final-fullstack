'use client';

import { Suspense, useEffect, useState } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import Link from 'next/link';
import { useAuth } from '../../context/AuthContext';
import { apiService } from '../../services/api';
import { Servicio } from '../../services/types';

function ReservarContent() {
  const { usuario } = useAuth();
  const router = useRouter();
  const searchParams = useSearchParams();
  const preselectedId = searchParams.get('servicioId') || '';

  const [servicios, setServicios] = useState<Servicio[]>([]);
  const [servicioId, setServicioId] = useState(preselectedId);
  const [fecha, setFecha] = useState('2026-12-10');
  const [hora, setHora] = useState('10:00');
  const [telefono, setTelefono] = useState('');
  const [motivo, setMotivo] = useState('');
  const [prioridad, setPrioridad] = useState('Normal');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  useEffect(() => {
    apiService.getServicios().then((res) => {
      setServicios(res.data);
      if (!preselectedId && res.data.length > 0) {
        setServicioId(res.data[0]._id);
      }
    });
  }, [preselectedId]);

  useEffect(() => {
    if (usuario?.telefono) setTelefono(usuario.telefono);
  }, [usuario]);

  const servicioSeleccionado = servicios.find((s) => s._id === servicioId);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!usuario) {
      router.push('/login');
      return;
    }
    setSubmitting(true);
    setError('');
    setSuccess('');

    try {
      const res = await apiService.crearCita({
        servicioId,
        pacienteNombre: usuario.nombre,
        pacienteEmail: usuario.email,
        pacienteTelefono: telefono || usuario.telefono || '999-000-000',
        fecha,
        hora,
        motivo,
        prioridad,
      });
      setSuccess(`¡Reserva confirmada! Código: ${res.data.codigoReserva}. Redirigiendo a Mis Citas...`);
      setTimeout(() => router.push('/mis-citas'), 1400);
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Error al registrar la cita.');
    } finally {
      setSubmitting(false);
    }
  };

  if (!usuario) {
    return (
      <div className="container" style={{ paddingTop: '2.5rem', maxWidth: '640px' }}>
        <div className="card" style={{ textAlign: 'center', padding: '2.5rem' }}>
          <h1 style={{ marginBottom: '0.5rem' }}>Inicia sesión para reservar</h1>
          <p style={{ color: 'var(--muted)', marginBottom: '1.5rem' }}>
            Necesitas una cuenta de cliente para agendar tu cita y consultar tu historial en MongoDB.
          </p>
          <div style={{ display: 'flex', gap: '0.75rem', justifyContent: 'center' }}>
            <Link href="/login" className="btn btn-primary">
              Iniciar Sesión
            </Link>
            <Link href="/registro" className="btn btn-outline">
              Crear Cuenta Gratis
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="container" style={{ paddingTop: '2rem', maxWidth: '760px' }}>
      <h1 style={{ marginBottom: '0.35rem' }}>Reservar Cita Médica</h1>
      <p style={{ color: 'var(--muted)', marginBottom: '1.5rem' }}>
        Selecciona el servicio, fecha y horario. Tu reserva se sincroniza al instante con el Panel Admin Angular.
      </p>

      {error && <div className="alert alert-error">{error}</div>}
      {success && <div className="alert alert-success">{success}</div>}

      <form onSubmit={handleSubmit} className="card" style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
        <div>
          <label style={{ display: 'block', fontWeight: 600, marginBottom: '0.35rem' }}>Servicio Médico *</label>
          <select className="select" value={servicioId} onChange={(e) => setServicioId(e.target.value)} required>
            {servicios.map((s) => (
              <option key={s._id} value={s._id}>
                {s.icono} {s.nombre} — {s.especialidad} (S/ {s.precio.toFixed(2)})
              </option>
            ))}
          </select>
        </div>

        {servicioSeleccionado && (
          <div style={{ background: '#f0fdfa', border: '1px solid #99f6e4', borderRadius: '10px', padding: '0.85rem' }}>
            <strong>{servicioSeleccionado.nombre}</strong> · {servicioSeleccionado.medico} · Duración:{' '}
            {servicioSeleccionado.duracionMin} min ·{' '}
            <strong style={{ color: 'var(--primary)' }}>S/ {servicioSeleccionado.precio.toFixed(2)}</strong>
          </div>
        )}

        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
          <div>
            <label style={{ display: 'block', fontWeight: 600, marginBottom: '0.35rem' }}>Fecha *</label>
            <input type="date" className="input" value={fecha} onChange={(e) => setFecha(e.target.value)} required />
          </div>
          <div>
            <label style={{ display: 'block', fontWeight: 600, marginBottom: '0.35rem' }}>Hora *</label>
            <input type="time" className="input" value={hora} onChange={(e) => setHora(e.target.value)} required />
          </div>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
          <div>
            <label style={{ display: 'block', fontWeight: 600, marginBottom: '0.35rem' }}>Teléfono de contacto *</label>
            <input className="input" value={telefono} onChange={(e) => setTelefono(e.target.value)} required />
          </div>
          <div>
            <label style={{ display: 'block', fontWeight: 600, marginBottom: '0.35rem' }}>Prioridad</label>
            <select className="select" value={prioridad} onChange={(e) => setPrioridad(e.target.value)}>
              <option value="Normal">Normal</option>
              <option value="Alta">Alta</option>
              <option value="Urgente">Urgente</option>
            </select>
          </div>
        </div>

        <div>
          <label style={{ display: 'block', fontWeight: 600, marginBottom: '0.35rem' }}>Motivo de la consulta *</label>
          <textarea
            className="textarea"
            rows={3}
            minLength={5}
            required
            placeholder="Describe brevemente tus síntomas o el motivo de tu consulta..."
            value={motivo}
            onChange={(e) => setMotivo(e.target.value)}
          />
        </div>

        <button type="submit" className="btn btn-primary" disabled={submitting}>
          {submitting ? 'Registrando reserva...' : 'Confirmar Reserva de Cita'}
        </button>
      </form>
    </div>
  );
}

export default function ReservarPage() {
  return (
    <Suspense fallback={<div className="container" style={{ paddingTop: '2rem' }}>Cargando formulario...</div>}>
      <ReservarContent />
    </Suspense>
  );
}

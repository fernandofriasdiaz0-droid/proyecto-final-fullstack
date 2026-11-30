import { NextFunction, Request, Response } from 'express';
import { CitaModel } from '../models/cita.model';
import { ServicioModel } from '../models/servicio.model';
import { UsuarioModel } from '../models/usuario.model';

const generarCodigoReserva = (): string => {
  const random = Math.floor(1000 + Math.random() * 9000);
  return `MED-2026-${random}`;
};

export const listarCitas = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const { buscar, estado, prioridad } = req.query;
    const filtro: Record<string, unknown> = {};

    // Si el usuario es cliente, solo ve sus propias citas
    if (req.usuario?.rol === 'cliente') {
      filtro.usuarioId = req.usuario.id;
    }

    if (estado && estado !== 'Todos') {
      filtro.estado = String(estado);
    }

    if (prioridad && prioridad !== 'Todas') {
      filtro.prioridad = String(prioridad);
    }

    if (buscar && String(buscar).trim()) {
      const regex = new RegExp(String(buscar).trim(), 'i');
      filtro.$or = [
        { codigoReserva: regex },
        { pacienteNombre: regex },
        { pacienteEmail: regex },
        { motivo: regex },
      ];
    }

    const citas = await CitaModel.find(filtro)
      .populate('usuarioId', 'nombre email telefono rol')
      .populate('servicioId', 'nombre especialidad medico precio duracionMin icono')
      .sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      total: citas.length,
      data: citas,
    });
  } catch (error) {
    next(error);
  }
};

export const listarMisCitas = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const citas = await CitaModel.find({ usuarioId: req.usuario?.id })
      .populate('servicioId', 'nombre especialidad medico precio duracionMin icono')
      .sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      total: citas.length,
      data: citas,
    });
  } catch (error) {
    next(error);
  }
};

export const obtenerCitaPorId = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const cita = await CitaModel.findById(req.params.id)
      .populate('usuarioId', 'nombre email telefono rol')
      .populate('servicioId', 'nombre especialidad medico precio duracionMin icono descripcion');

    if (!cita) {
      res.status(404).json({ success: false, message: 'Cita o reserva no encontrada.' });
      return;
    }

    // Seguridad: un cliente solo puede ver el detalle de sus propias citas
    const ownerId =
      typeof cita.usuarioId === 'object' && cita.usuarioId && '_id' in cita.usuarioId
        ? String((cita.usuarioId as { _id: unknown })._id)
        : String(cita.usuarioId);

    if (req.usuario?.rol === 'cliente' && ownerId !== req.usuario.id) {
      res.status(403).json({ success: false, message: 'No tienes permiso para ver esta cita.' });
      return;
    }

    res.status(200).json({ success: true, data: cita });
  } catch (error) {
    next(error);
  }
};

export const crearCita = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const {
      servicioId,
      usuarioId,
      pacienteNombre,
      pacienteEmail,
      pacienteTelefono,
      fecha,
      hora,
      motivo,
      notas,
      prioridad,
    } = req.body;

    const servicio = await ServicioModel.findById(servicioId);
    if (!servicio) {
      res.status(404).json({ success: false, message: 'El servicio médico seleccionado no existe.' });
      return;
    }

    const clienteIdFinal = req.usuario?.rol === 'admin' && usuarioId ? usuarioId : req.usuario?.id;
    const usuarioDb = await UsuarioModel.findById(clienteIdFinal);

    if (!usuarioDb) {
      res.status(404).json({ success: false, message: 'Usuario cliente no encontrado.' });
      return;
    }

    const nuevaCita = await CitaModel.create({
      codigoReserva: generarCodigoReserva(),
      usuarioId: usuarioDb._id,
      servicioId: servicio._id,
      pacienteNombre: pacienteNombre || usuarioDb.nombre,
      pacienteEmail: pacienteEmail || usuarioDb.email,
      pacienteTelefono: pacienteTelefono || usuarioDb.telefono || '999-000-000',
      fecha,
      hora,
      motivo,
      notas: notas || '',
      precioTotal: servicio.precio,
      estado: 'Pendiente',
      prioridad: prioridad || 'Normal',
    });

    const citaPopulada = await CitaModel.findById(nuevaCita._id)
      .populate('usuarioId', 'nombre email telefono rol')
      .populate('servicioId', 'nombre especialidad medico precio duracionMin icono');

    res.status(201).json({
      success: true,
      message: 'Cita reservada correctamente.',
      data: citaPopulada,
    });
  } catch (error) {
    next(error);
  }
};

export const actualizarCita = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const cita = await CitaModel.findById(req.params.id);
    if (!cita) {
      res.status(404).json({ success: false, message: 'Cita no encontrada.' });
      return;
    }

    // Si es cliente, solo puede cancelar su propia cita
    if (req.usuario?.rol === 'cliente') {
      if (String(cita.usuarioId) !== req.usuario.id) {
        res.status(403).json({ success: false, message: 'No puedes modificar citas de otros clientes.' });
        return;
      }
      if (req.body.estado !== 'Cancelada') {
        res.status(403).json({
          success: false,
          message: 'Como cliente solo puedes cancelar tus reservas pendientes.',
        });
        return;
      }
      cita.estado = 'Cancelada';
      await cita.save();
    } else {
      // Admin puede actualizar estado, fecha, hora, prioridad y notas
      const { estado, fecha, hora, prioridad, notas, motivo } = req.body;
      if (estado) cita.estado = estado;
      if (fecha) cita.fecha = fecha;
      if (hora) cita.hora = hora;
      if (prioridad) cita.prioridad = prioridad;
      if (notas !== undefined) cita.notas = notas;
      if (motivo) cita.motivo = motivo;
      await cita.save();
    }

    const citaActualizada = await CitaModel.findById(cita._id)
      .populate('usuarioId', 'nombre email telefono rol')
      .populate('servicioId', 'nombre especialidad medico precio duracionMin icono');

    res.status(200).json({
      success: true,
      message: 'Cita actualizada correctamente.',
      data: citaActualizada,
    });
  } catch (error) {
    next(error);
  }
};

export const eliminarCita = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const eliminada = await CitaModel.findByIdAndDelete(req.params.id);
    if (!eliminada) {
      res.status(404).json({ success: false, message: 'Cita no encontrada.' });
      return;
    }
    res.status(200).json({
      success: true,
      message: 'Cita eliminada permanentemente.',
      data: eliminada,
    });
  } catch (error) {
    next(error);
  }
};

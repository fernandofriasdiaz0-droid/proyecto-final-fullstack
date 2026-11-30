import { NextFunction, Request, Response } from 'express';
import { UsuarioModel } from '../models/usuario.model';
import { ServicioModel } from '../models/servicio.model';
import { CitaModel } from '../models/cita.model';

export const obtenerResumenDashboard = async (
  _req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const [totalUsuarios, totalClientes, totalServicios, serviciosActivos, citas] = await Promise.all([
      UsuarioModel.countDocuments(),
      UsuarioModel.countDocuments({ rol: 'cliente' }),
      ServicioModel.countDocuments(),
      ServicioModel.countDocuments({ disponible: true }),
      CitaModel.find()
        .populate('servicioId', 'nombre especialidad precio')
        .populate('usuarioId', 'nombre email')
        .sort({ createdAt: -1 }),
    ]);

    const ingresosTotales = citas
      .filter((c) => c.estado !== 'Cancelada')
      .reduce((acc, c) => acc + (c.precioTotal || 0), 0);

    const citasPorEstado = citas.reduce<Record<string, number>>((acc, cita) => {
      return { ...acc, [cita.estado]: (acc[cita.estado] || 0) + 1 };
    }, {});

    const citasPorEspecialidad = citas.reduce<Record<string, number>>((acc, cita) => {
      const serv = cita.servicioId as unknown as { especialidad?: string } | null;
      const esp = serv?.especialidad || 'General';
      return { ...acc, [esp]: (acc[esp] || 0) + 1 };
    }, {});

    res.status(200).json({
      success: true,
      data: {
        kpis: {
          totalUsuarios,
          totalClientes,
          totalServicios,
          serviciosActivos,
          totalCitas: citas.length,
          citasPendientes: citasPorEstado['Pendiente'] || 0,
          citasConfirmadas: citasPorEstado['Confirmada'] || 0,
          citasCompletadas: citasPorEstado['Completada'] || 0,
          ingresosTotales,
        },
        citasPorEstado,
        citasPorEspecialidad,
        ultimasCitas: citas.slice(0, 6),
      },
    });
  } catch (error) {
    next(error);
  }
};

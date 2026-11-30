import { NextFunction, Request, Response } from 'express';
import { ServicioModel } from '../models/servicio.model';

export const listarServicios = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const { buscar, especialidad, disponible, maxPrecio } = req.query;
    const filtro: Record<string, unknown> = {};

    if (especialidad && especialidad !== 'Todas') {
      filtro.especialidad = String(especialidad);
    }

    if (disponible === 'true') {
      filtro.disponible = true;
    } else if (disponible === 'false') {
      filtro.disponible = false;
    }

    if (maxPrecio && !Number.isNaN(Number(maxPrecio))) {
      filtro.precio = { $lte: Number(maxPrecio) };
    }

    if (buscar && String(buscar).trim()) {
      const regex = new RegExp(String(buscar).trim(), 'i');
      filtro.$or = [{ nombre: regex }, { descripcion: regex }, { medico: regex }, { especialidad: regex }];
    }

    const servicios = await ServicioModel.find(filtro).sort({ destacado: -1, createdAt: -1 });

    res.status(200).json({
      success: true,
      total: servicios.length,
      data: servicios,
    });
  } catch (error) {
    next(error);
  }
};

export const obtenerServicioPorId = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const servicio = await ServicioModel.findById(req.params.id);
    if (!servicio) {
      res.status(404).json({ success: false, message: 'Servicio médico no encontrado.' });
      return;
    }
    res.status(200).json({ success: true, data: servicio });
  } catch (error) {
    next(error);
  }
};

export const crearServicio = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const nuevoServicio = await ServicioModel.create(req.body);
    res.status(201).json({
      success: true,
      message: 'Servicio médico registrado correctamente.',
      data: nuevoServicio,
    });
  } catch (error) {
    next(error);
  }
};

export const actualizarServicio = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const servicioActualizado = await ServicioModel.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true,
    });
    if (!servicioActualizado) {
      res.status(404).json({ success: false, message: 'Servicio médico no encontrado.' });
      return;
    }
    res.status(200).json({
      success: true,
      message: 'Servicio médico actualizado correctamente.',
      data: servicioActualizado,
    });
  } catch (error) {
    next(error);
  }
};

export const eliminarServicio = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const eliminado = await ServicioModel.findByIdAndDelete(req.params.id);
    if (!eliminado) {
      res.status(404).json({ success: false, message: 'Servicio médico no encontrado.' });
      return;
    }
    res.status(200).json({
      success: true,
      message: 'Servicio médico eliminado correctamente.',
      data: eliminado,
    });
  } catch (error) {
    next(error);
  }
};

import { NextFunction, Request, Response } from 'express';
import mongoose from 'mongoose';

export const notFoundHandler = (req: Request, res: Response): void => {
  res.status(404).json({
    success: false,
    message: `Ruta no encontrada: ${req.method} ${req.originalUrl}`,
  });
};

export const errorHandler = (
  err: unknown,
  _req: Request,
  res: Response,
  _next: NextFunction
): void => {
  if (err instanceof mongoose.Error.ValidationError) {
    const errores = Object.values(err.errors).map((e) => e.message);
    res.status(400).json({
      success: false,
      message: 'Error de validación en los datos enviados',
      errors: errores,
    });
    return;
  }

  if (err instanceof mongoose.Error.CastError) {
    res.status(400).json({
      success: false,
      message: `Identificador inválido para el campo ${err.path}`,
    });
    return;
  }

  const mongoErr = err as { code?: number; keyPattern?: Record<string, unknown> };
  if (mongoErr && mongoErr.code === 11000) {
    const campo = Object.keys(mongoErr.keyPattern || {})[0] || 'registro';
    res.status(409).json({
      success: false,
      message: `Ya existe un registro con el mismo valor en '${campo}'.`,
    });
    return;
  }

  console.error('❌ Error no controlado en el servidor:', err);
  res.status(500).json({
    success: false,
    message: 'Error interno del servidor. Intenta nuevamente.',
  });
};

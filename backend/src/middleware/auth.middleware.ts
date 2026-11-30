import { NextFunction, Request, Response } from 'express';
import jwt from 'jsonwebtoken';
import { RolUsuario } from '../models/usuario.model';

export interface JwtPayloadUsuario {
  id: string;
  nombre: string;
  email: string;
  rol: RolUsuario;
}

declare global {
  namespace Express {
    interface Request {
      usuario?: JwtPayloadUsuario;
    }
  }
}

export const getJwtSecret = (): string =>
  process.env.JWT_SECRET || 'medisys_final_secret_dev_2026_cambiar_en_produccion';

export const verificarToken = (req: Request, res: Response, next: NextFunction): void => {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    res.status(401).json({
      success: false,
      code: 'TOKEN_REQUIRED',
      message: 'Acceso denegado. Debes iniciar sesión y enviar un token Bearer JWT.',
    });
    return;
  }

  const token = authHeader.split(' ')[1];
  try {
    const decoded = jwt.verify(token, getJwtSecret()) as JwtPayloadUsuario;
    req.usuario = decoded;
    next();
  } catch (error: unknown) {
    const isExpired = error instanceof Error && error.name === 'TokenExpiredError';
    res.status(401).json({
      success: false,
      code: isExpired ? 'TOKEN_EXPIRED' : 'TOKEN_INVALID',
      message: isExpired
        ? 'Tu sesión ha expirado. Inicia sesión nuevamente.'
        : 'Token de autenticación inválido.',
    });
  }
};

export const autorizarRoles = (...rolesPermitidos: RolUsuario[]) => {
  return (req: Request, res: Response, next: NextFunction): void => {
    if (!req.usuario || !rolesPermitidos.includes(req.usuario.rol)) {
      res.status(403).json({
        success: false,
        code: 'FORBIDDEN_ROLE',
        message: 'No tienes permisos suficientes para acceder a este recurso.',
      });
      return;
    }
    next();
  };
};

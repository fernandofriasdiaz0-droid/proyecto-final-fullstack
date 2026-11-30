import { NextFunction, Request, Response } from 'express';
import jwt, { SignOptions } from 'jsonwebtoken';
import { UsuarioModel, RolUsuario } from '../models/usuario.model';
import { getJwtSecret } from '../middleware/auth.middleware';

const generarToken = (usuario: { _id: unknown; nombre: string; email: string; rol: RolUsuario }): string => {
  const expiresIn = (process.env.JWT_EXPIRES_IN || '12h') as SignOptions['expiresIn'];
  return jwt.sign(
    {
      id: String(usuario._id),
      nombre: usuario.nombre,
      email: usuario.email,
      rol: usuario.rol,
    },
    getJwtSecret(),
    { expiresIn }
  );
};

export const registrarUsuario = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const { nombre, email, password, telefono, rol } = req.body;

    if (!nombre || !email || !password) {
      res.status(400).json({
        success: false,
        message: 'Nombre, correo electrónico y contraseña son obligatorio.',
      });
      return;
    }

    const existe = await UsuarioModel.findOne({ email: String(email).toLowerCase().trim() });
    if (existe) {
      res.status(409).json({
        success: false,
        message: 'Ya existe una cuenta registrada con ese correo electrónico.',
      });
      return;
    }

    // Por seguridad, el registro público crea cuentas de rol 'cliente' salvo que se indique explícitamente
    const rolSeguro: RolUsuario = rol === 'admin' ? 'admin' : 'cliente';

    const nuevoUsuario = await UsuarioModel.create({
      nombre,
      email,
      password,
      telefono: telefono || '999-000-000',
      rol: rolSeguro,
    });

    const token = generarToken(nuevoUsuario);

    res.status(201).json({
      success: true,
      message: 'Cuenta registrada exitosamente.',
      data: {
        token,
        usuario: {
          _id: nuevoUsuario._id,
          nombre: nuevoUsuario.nombre,
          email: nuevoUsuario.email,
          telefono: nuevoUsuario.telefono,
          rol: nuevoUsuario.rol,
          activo: nuevoUsuario.activo,
        },
      },
    });
  } catch (error) {
    next(error);
  }
};

export const loginUsuario = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      res.status(400).json({
        success: false,
        message: 'Ingresa tu correo electrónico y contraseña.',
      });
      return;
    }

    const usuario = await UsuarioModel.findOne({
      email: String(email).toLowerCase().trim(),
    }).select('+password');

    if (!usuario || !(await usuario.compararPassword(String(password)))) {
      res.status(401).json({
        success: false,
        message: 'Credenciales incorrectas. Verifica tu correo y contraseña.',
      });
      return;
    }

    if (!usuario.activo) {
      res.status(403).json({
        success: false,
        message: 'Tu cuenta se encuentra desactivada. Contacta al administrador.',
      });
      return;
    }

    usuario.ultimoAcceso = new Date();
    await usuario.save({ validateBeforeSave: false });

    const token = generarToken(usuario);

    res.status(200).json({
      success: true,
      message: `Bienvenido, ${usuario.nombre}.`,
      data: {
        token,
        usuario: {
          _id: usuario._id,
          nombre: usuario.nombre,
          email: usuario.email,
          telefono: usuario.telefono,
          rol: usuario.rol,
          activo: usuario.activo,
          ultimoAcceso: usuario.ultimoAcceso,
        },
      },
    });
  } catch (error) {
    next(error);
  }
};

export const obtenerPerfil = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const usuario = await UsuarioModel.findById(req.usuario?.id);
    if (!usuario) {
      res.status(404).json({ success: false, message: 'Usuario no encontrado.' });
      return;
    }
    res.status(200).json({ success: true, data: usuario });
  } catch (error) {
    next(error);
  }
};

export const listarUsuarios = async (_req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const usuarios = await UsuarioModel.find().sort({ createdAt: -1 });
    res.status(200).json({
      success: true,
      total: usuarios.length,
      data: usuarios,
    });
  } catch (error) {
    next(error);
  }
};

export const actualizarRolUsuario = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const { rol, activo } = req.body;
    const updateData: Partial<{ rol: RolUsuario; activo: boolean }> = {};

    if (rol && ['admin', 'cliente'].includes(rol)) {
      updateData.rol = rol;
    }
    if (typeof activo === 'boolean') {
      updateData.activo = activo;
    }

    const usuario = await UsuarioModel.findByIdAndUpdate(req.params.id, updateData, {
      new: true,
      runValidators: true,
    });

    if (!usuario) {
      res.status(404).json({ success: false, message: 'Usuario no encontrado.' });
      return;
    }

    res.status(200).json({
      success: true,
      message: 'Usuario actualizado correctamente.',
      data: usuario,
    });
  } catch (error) {
    next(error);
  }
};

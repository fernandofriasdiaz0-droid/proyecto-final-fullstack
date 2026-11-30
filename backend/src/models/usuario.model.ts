import mongoose, { Document, Schema } from 'mongoose';
import bcrypt from 'bcryptjs';

export type RolUsuario = 'admin' | 'cliente';

export interface IUsuario extends Document {
  nombre: string;
  email: string;
  password: string;
  telefono: string;
  rol: RolUsuario;
  activo: boolean;
  ultimoAcceso?: Date;
  createdAt: Date;
  updatedAt: Date;
  compararPassword(passwordPlana: string): Promise<boolean>;
}

const UsuarioSchema = new Schema<IUsuario>(
  {
    nombre: {
      type: String,
      required: [true, 'El nombre completo es obligatorio'],
      trim: true,
      minlength: [3, 'El nombre debe tener al menos 3 caracteres'],
      maxlength: [100, 'El nombre no puede superar 100 caracteres'],
    },
    email: {
      type: String,
      required: [true, 'El correo electrónico es obligatorio'],
      unique: true,
      lowercase: true,
      trim: true,
      match: [/^[^\s@]+@[^\s@]+\.[^\s@]+$/, 'Formato de correo electrónico inválido'],
    },
    password: {
      type: String,
      required: [true, 'La contraseña es obligatoria'],
      minlength: [6, 'La contraseña debe tener al menos 6 caracteres'],
      select: false,
    },
    telefono: {
      type: String,
      trim: true,
      default: '999-000-000',
    },
    rol: {
      type: String,
      enum: ['admin', 'cliente'],
      default: 'cliente',
    },
    activo: {
      type: Boolean,
      default: true,
    },
    ultimoAcceso: {
      type: Date,
      default: Date.now,
    },
  },
  {
    timestamps: true,
    versionKey: false,
  }
);

UsuarioSchema.pre('save', async function (next) {
  if (!this.isModified('password')) {
    return next();
  }
  const salt = await bcrypt.genSalt(10);
  this.password = await bcrypt.hash(this.password, salt);
  next();
});

UsuarioSchema.methods.compararPassword = async function (passwordPlana: string): Promise<boolean> {
  return bcrypt.compare(passwordPlana, this.password);
};

export const UsuarioModel = mongoose.model<IUsuario>('Usuario', UsuarioSchema);

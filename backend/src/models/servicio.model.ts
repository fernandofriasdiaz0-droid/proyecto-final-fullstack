import mongoose, { Document, Schema } from 'mongoose';

export type EspecialidadMedica =
  | 'Cardiología'
  | 'Dermatología'
  | 'Pediatría'
  | 'Medicina General'
  | 'Odontología'
  | 'Traumatología'
  | 'Ginecología'
  | 'Neurología';

export interface IServicio extends Document {
  nombre: string;
  descripcion: string;
  especialidad: EspecialidadMedica;
  medico: string;
  precio: number;
  duracionMin: number;
  disponible: boolean;
  destacado: boolean;
  icono: string;
  createdAt: Date;
  updatedAt: Date;
}

const ServicioSchema = new Schema<IServicio>(
  {
    nombre: {
      type: String,
      required: [true, 'El nombre del servicio médico es obligatorio'],
      trim: true,
      minlength: [3, 'El nombre debe tener al menos 3 caracteres'],
      maxlength: [120, 'El nombre no puede superar 120 caracteres'],
    },
    descripcion: {
      type: String,
      required: [true, 'La descripción del servicio es obligatoria'],
      trim: true,
      minlength: [10, 'La descripción debe tener al menos 10 caracteres'],
    },
    especialidad: {
      type: String,
      required: [true, 'La especialidad es obligatoria'],
      enum: [
        'Cardiología',
        'Dermatología',
        'Pediatría',
        'Medicina General',
        'Odontología',
        'Traumatología',
        'Ginecología',
        'Neurología',
      ],
    },
    medico: {
      type: String,
      required: [true, 'El profesional responsable es obligatorio'],
      trim: true,
    },
    precio: {
      type: Number,
      required: [true, 'El precio del servicio es obligatorio'],
      min: [0, 'El precio no puede ser negativo'],
    },
    duracionMin: {
      type: Number,
      required: true,
      min: [10, 'La duración mínima es de 10 minutos'],
      max: [240, 'La duración máxima es de 240 minutos'],
      default: 30,
    },
    disponible: {
      type: Boolean,
      default: true,
    },
    destacado: {
      type: Boolean,
      default: false,
    },
    icono: {
      type: String,
      default: '🩺',
    },
  },
  {
    timestamps: true,
    versionKey: false,
  }
);

export const ServicioModel = mongoose.model<IServicio>('Servicio', ServicioSchema);

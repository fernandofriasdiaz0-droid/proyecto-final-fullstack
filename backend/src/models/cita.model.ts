import mongoose, { Document, Schema, Types } from 'mongoose';

export type EstadoCita =
  | 'Pendiente'
  | 'Confirmada'
  | 'En Atención'
  | 'Completada'
  | 'Cancelada';

export type PrioridadCita = 'Normal' | 'Alta' | 'Urgente';

export interface ICita extends Document {
  codigoReserva: string;
  usuarioId: Types.ObjectId;
  servicioId: Types.ObjectId;
  pacienteNombre: string;
  pacienteEmail: string;
  pacienteTelefono: string;
  fecha: string;
  hora: string;
  motivo: string;
  notas?: string;
  precioTotal: number;
  estado: EstadoCita;
  prioridad: PrioridadCita;
  createdAt: Date;
  updatedAt: Date;
}

const CitaSchema = new Schema<ICita>(
  {
    codigoReserva: {
      type: String,
      unique: true,
      required: true,
      trim: true,
    },
    usuarioId: {
      type: Schema.Types.ObjectId,
      ref: 'Usuario',
      required: [true, 'El usuario (cliente) es obligatorio'],
    },
    servicioId: {
      type: Schema.Types.ObjectId,
      ref: 'Servicio',
      required: [true, 'El servicio médico es obligatorio'],
    },
    pacienteNombre: {
      type: String,
      required: [true, 'El nombre del paciente es obligatorio'],
      trim: true,
    },
    pacienteEmail: {
      type: String,
      required: [true, 'El correo del paciente es obligatorio'],
      trim: true,
      lowercase: true,
    },
    pacienteTelefono: {
      type: String,
      required: [true, 'El teléfono del paciente es obligatorio'],
      trim: true,
    },
    fecha: {
      type: String,
      required: [true, 'La fecha de la cita es obligatoria'],
      match: [/^\d{4}-\d{2}-\d{2}$/, 'La fecha debe tener formato YYYY-MM-DD'],
    },
    hora: {
      type: String,
      required: [true, 'La hora de la cita es obligatoria'],
      match: [/^\d{2}:\d{2}$/, 'La hora debe tener formato HH:mm'],
    },
    motivo: {
      type: String,
      required: [true, 'El motivo de la consulta es obligatorio'],
      trim: true,
      minlength: [5, 'El motivo debe tener al menos 5 caracteres'],
    },
    notas: {
      type: String,
      trim: true,
      default: '',
    },
    precioTotal: {
      type: Number,
      required: true,
      min: [0, 'El precio total no puede ser negativo'],
    },
    estado: {
      type: String,
      enum: ['Pendiente', 'Confirmada', 'En Atención', 'Completada', 'Cancelada'],
      default: 'Pendiente',
    },
    prioridad: {
      type: String,
      enum: ['Normal', 'Alta', 'Urgente'],
      default: 'Normal',
    },
  },
  {
    timestamps: true,
    versionKey: false,
  }
);

export const CitaModel = mongoose.model<ICita>('Cita', CitaSchema);

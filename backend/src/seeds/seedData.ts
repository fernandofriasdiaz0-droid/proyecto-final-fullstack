import { UsuarioModel } from '../models/usuario.model';
import { ServicioModel } from '../models/servicio.model';
import { CitaModel } from '../models/cita.model';

export const seedDatabaseIfEmpty = async (): Promise<void> => {
  const usuariosCount = await UsuarioModel.countDocuments();
  let adminUser;
  let cliente1;
  let cliente2;

  if (usuariosCount === 0) {
    adminUser = await UsuarioModel.create({
      nombre: 'Fernando Frías (Admin)',
      email: 'admin@medisys.com',
      password: 'Admin123!',
      telefono: '987-654-321',
      rol: 'admin',
    });

    cliente1 = await UsuarioModel.create({
      nombre: 'María Elena Mendoza',
      email: 'cliente@medisys.com',
      password: 'Cliente123!',
      telefono: '912-345-678',
      rol: 'cliente',
    });

    cliente2 = await UsuarioModel.create({
      nombre: 'Carlos Alberto Quispe',
      email: 'carlos.quispe@medisys.com',
      password: 'Cliente123!',
      telefono: '945-123-890',
      rol: 'cliente',
    });

    console.log('🌱 Seed: 3 usuarios creados (1 admin, 2 clientes).');
  } else {
    adminUser = await UsuarioModel.findOne({ rol: 'admin' });
    const clientes = await UsuarioModel.find({ rol: 'cliente' }).limit(2);
    cliente1 = clientes[0] || adminUser;
    cliente2 = clientes[1] || cliente1;
  }

  const serviciosCount = await ServicioModel.countDocuments();
  let servicios = [];

  if (serviciosCount === 0) {
    servicios = await ServicioModel.insertMany([
      {
        nombre: 'Consulta de Cardiología Integral',
        descripcion: 'Evaluación cardiovascular completa, control de presión arterial y lectura de electrocardiograma.',
        especialidad: 'Cardiología',
        medico: 'Dr. Ricardo Morales',
        precio: 150,
        duracionMin: 40,
        disponible: true,
        destacado: true,
        icono: '❤️',
      },
      {
        nombre: 'Consulta de Medicina General',
        descripcion: 'Atención clínica primaria, diagnóstico preventivo, control de signos vitales y receta médica.',
        especialidad: 'Medicina General',
        medico: 'Dra. Sofía Paredes',
        precio: 80,
        duracionMin: 30,
        disponible: true,
        destacado: true,
        icono: '🩺',
      },
      {
        nombre: 'Evaluación Dermatológica Clínica',
        descripcion: 'Diagnóstico y tratamiento especializado de afecciones cutáneas, alergias y dermatoscopía digital.',
        especialidad: 'Dermatología',
        medico: 'Dra. Valeria Lozano',
        precio: 130,
        duracionMin: 30,
        disponible: true,
        destacado: true,
        icono: '✨',
      },
      {
        nombre: 'Control Pediátrico Integral',
        descripcion: 'Evaluación de crecimiento y desarrollo infantil, calendario de vacunación y asesoría nutricional.',
        especialidad: 'Pediatría',
        medico: 'Dr. Jorge Villanueva',
        precio: 110,
        duracionMin: 35,
        disponible: true,
        destacado: false,
        icono: '👶',
      },
      {
        nombre: 'Odontología Preventiva y Profilaxis',
        descripcion: 'Limpieza dental ultrasónica, fluorización, diagnóstico bucal completo y plan odontológico.',
        especialidad: 'Odontología',
        medico: 'Dra. Camila Salazar',
        precio: 120,
        duracionMin: 45,
        disponible: true,
        destacado: true,
        icono: '🦷',
      },
      {
        nombre: 'Consulta de Traumatología y Ortopedia',
        descripcion: 'Evaluación de lesiones musculares, articulares, columna vertebral y plan de rehabilitación.',
        especialidad: 'Traumatología',
        medico: 'Dr. Luis Fernando Castro',
        precio: 140,
        duracionMin: 35,
        disponible: true,
        destacado: false,
        icono: '🦴',
      },
      {
        nombre: 'Control Ginecológico Preventivo',
        descripcion: 'Chequeo integral de salud femenina, orientación clínica y seguimiento especializado.',
        especialidad: 'Ginecología',
        medico: 'Dra. Patricia Rojas',
        precio: 145,
        duracionMin: 40,
        disponible: true,
        destacado: false,
        icono: '🌸',
      },
      {
        nombre: 'Evaluación Neurológica Especializada',
        descripcion: 'Diagnóstico de migrañas, trastornos del sueño, memoria y evaluación del sistema nervioso.',
        especialidad: 'Neurología',
        medico: 'Dr. Esteban Herrera',
        precio: 170,
        duracionMin: 45,
        disponible: true,
        destacado: false,
        icono: '🧠',
      },
    ]);
    console.log(`🌱 Seed: ${servicios.length} servicios médicos creados.`);
  } else {
    servicios = await ServicioModel.find().limit(6);
  }

  const citasCount = await CitaModel.countDocuments();
  if (citasCount === 0 && cliente1 && cliente2 && servicios.length >= 4) {
    await CitaModel.insertMany([
      {
        codigoReserva: 'MED-2026-1001',
        usuarioId: cliente1._id,
        servicioId: servicios[0]._id,
        pacienteNombre: cliente1.nombre,
        pacienteEmail: cliente1.email,
        pacienteTelefono: cliente1.telefono,
        fecha: '2026-12-03',
        hora: '09:30',
        motivo: 'Chequeo preventivo cardiovascular anual y revisión de presión.',
        precioTotal: servicios[0].precio,
        estado: 'Confirmada',
        prioridad: 'Normal',
      },
      {
        codigoReserva: 'MED-2026-1002',
        usuarioId: cliente1._id,
        servicioId: servicios[2]._id,
        pacienteNombre: cliente1.nombre,
        pacienteEmail: cliente1.email,
        pacienteTelefono: cliente1.telefono,
        fecha: '2026-12-05',
        hora: '11:00',
        motivo: 'Evaluación dermatológica por sensibilidad en la piel.',
        precioTotal: servicios[2].precio,
        estado: 'Pendiente',
        prioridad: 'Normal',
      },
      {
        codigoReserva: 'MED-2026-1003',
        usuarioId: cliente2._id,
        servicioId: servicios[1]._id,
        pacienteNombre: cliente2.nombre,
        pacienteEmail: cliente2.email,
        pacienteTelefono: cliente2.telefono,
        fecha: '2026-12-02',
        hora: '15:00',
        motivo: 'Control general y revisión de exámenes de laboratorio.',
        precioTotal: servicios[1].precio,
        estado: 'Completada',
        prioridad: 'Normal',
      },
      {
        codigoReserva: 'MED-2026-1004',
        usuarioId: cliente2._id,
        servicioId: servicios[4]._id,
        pacienteNombre: cliente2.nombre,
        pacienteEmail: cliente2.email,
        pacienteTelefono: cliente2.telefono,
        fecha: '2026-12-07',
        hora: '16:30',
        motivo: 'Limpieza dental preventiva y control semestral.',
        precioTotal: servicios[4].precio,
        estado: 'En Atención',
        prioridad: 'Alta',
      },
    ]);
    console.log('🌱 Seed: 4 citas médicas relacionadas (Usuario + Servicio) creadas.');
  }
};

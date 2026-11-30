import { Router } from 'express';
import {
  listarServicios,
  obtenerServicioPorId,
  crearServicio,
  actualizarServicio,
  eliminarServicio,
} from '../controllers/servicio.controller';
import { verificarToken, autorizarRoles } from '../middleware/auth.middleware';

const router = Router();

// Catálogo público de servicios médicos (para Next.js clientes y visitantes)
router.get('/', listarServicios);
router.get('/:id', obtenerServicioPorId);

// Operaciones administrativas protegidas con JWT + rol admin
router.post('/', verificarToken, autorizarRoles('admin'), crearServicio);
router.put('/:id', verificarToken, autorizarRoles('admin'), actualizarServicio);
router.delete('/:id', verificarToken, autorizarRoles('admin'), eliminarServicio);

export default router;

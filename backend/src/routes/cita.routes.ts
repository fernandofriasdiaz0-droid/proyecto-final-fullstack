import { Router } from 'express';
import {
  listarCitas,
  listarMisCitas,
  obtenerCitaPorId,
  crearCita,
  actualizarCita,
  eliminarCita,
} from '../controllers/cita.controller';
import { verificarToken, autorizarRoles } from '../middleware/auth.middleware';

const router = Router();

router.use(verificarToken);

router.get('/mis-citas', listarMisCitas);
router.get('/', listarCitas);
router.get('/:id', obtenerCitaPorId);
router.post('/', crearCita);
router.put('/:id', actualizarCita);
router.delete('/:id', autorizarRoles('admin'), eliminarCita);

export default router;

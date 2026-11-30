import { Router } from 'express';
import {
  registrarUsuario,
  loginUsuario,
  obtenerPerfil,
  listarUsuarios,
  actualizarRolUsuario,
} from '../controllers/auth.controller';
import { verificarToken, autorizarRoles } from '../middleware/auth.middleware';

const router = Router();

router.post('/register', registrarUsuario);
router.post('/login', loginUsuario);
router.get('/perfil', verificarToken, obtenerPerfil);
router.get('/usuarios', verificarToken, autorizarRoles('admin'), listarUsuarios);
router.patch('/usuarios/:id', verificarToken, autorizarRoles('admin'), actualizarRolUsuario);

export default router;

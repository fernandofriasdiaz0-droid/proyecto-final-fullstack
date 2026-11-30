import { Router } from 'express';
import { obtenerResumenDashboard } from '../controllers/dashboard.controller';
import { verificarToken, autorizarRoles } from '../middleware/auth.middleware';

const router = Router();

router.get('/resumen', verificarToken, autorizarRoles('admin'), obtenerResumenDashboard);

export default router;

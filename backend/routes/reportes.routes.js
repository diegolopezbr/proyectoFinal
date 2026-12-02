import { Router } from 'express';
import { reporteTurnoExcel } from '../controllers/reportes.controller.js';
import { verificarToken, soloOperador } from '../middleware/auth.js';

const router = Router();

router.use(verificarToken, soloOperador);

router.get('/turno/excel', reporteTurnoExcel);

export default router;

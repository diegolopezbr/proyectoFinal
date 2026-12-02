import { Router } from 'express';
import { login, obtenerPerfil } from '../controllers/auth.controller.js';
import { verificarToken } from '../middleware/auth.js';

const router = Router();

router.post('/login', login);
router.get('/perfil', verificarToken, obtenerPerfil);

export default router;

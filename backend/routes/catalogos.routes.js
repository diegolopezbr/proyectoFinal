import { Router } from 'express';
import { listarClientes, listarProductos } from '../controllers/catalogos.controller.js';
import { verificarToken } from '../middleware/auth.js';

const router = Router();

router.get('/clientes', verificarToken, listarClientes);
router.get('/productos', verificarToken, listarProductos);

export default router;

import { Router } from 'express';
import {
  listarPedidos,
  obtenerPedido,
  verSiguienteCaja,
  importarPedidos,
  eliminarPedido,
} from '../controllers/pedidos.controller.js';
import { verificarToken, soloAdmin } from '../middleware/auth.js';
import { subirArchivo } from '../middleware/subirArchivo.js';

const router = Router();

router.use(verificarToken);

router.get('/', listarPedidos);
router.get('/:id', obtenerPedido);
router.get('/:id/siguiente-caja', verSiguienteCaja);

router.post('/importar', soloAdmin, subirArchivo.single('archivo'), importarPedidos);
router.delete('/:id', soloAdmin, eliminarPedido);

export default router;

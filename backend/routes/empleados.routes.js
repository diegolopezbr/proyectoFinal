import { Router } from 'express';
import {
  listarEmpleados,
  crearEmpleado,
  actualizarEmpleado,
  eliminarEmpleado,
} from '../controllers/empleados.controller.js';
import { verificarToken, soloAdmin } from '../middleware/auth.js';

const router = Router();

router.use(verificarToken, soloAdmin);

router.get('/', listarEmpleados);
router.post('/', crearEmpleado);
router.put('/:id', actualizarEmpleado);
router.delete('/:id', eliminarEmpleado);

export default router;

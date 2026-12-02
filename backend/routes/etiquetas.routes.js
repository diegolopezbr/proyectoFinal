import { Router } from 'express';
import {
  listarEtiquetas,
  obtenerEtiqueta,
  vistaPrevia,
  crearEtiqueta,
  pdfEtiqueta,
  reimprimirEtiqueta,
  editarEtiqueta,
  eliminarEtiqueta,
  exportarEtiquetas,
} from '../controllers/etiquetas.controller.js';
import { verificarToken, soloAdmin, soloOperador } from '../middleware/auth.js';

const router = Router();

router.use(verificarToken);

router.get('/excel', soloAdmin, exportarEtiquetas);
router.get('/vista-previa', soloOperador, vistaPrevia);

router.get('/', listarEtiquetas);
router.post('/', soloOperador, crearEtiqueta);

router.get('/:id', obtenerEtiqueta);
router.get('/:id/pdf', pdfEtiqueta);
router.post('/:id/reimprimir', reimprimirEtiqueta);
router.put('/:id', editarEtiqueta);
router.delete('/:id', soloOperador, eliminarEtiqueta);

export default router;

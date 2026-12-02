import multer from 'multer';
import { HttpError } from '../utils/httpError.js';

const EXTENSIONES = ['csv', 'xlsx', 'xls'];

export const subirArchivo = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 5 * 1024 * 1024 },
  fileFilter: (req, archivo, cb) => {
    const extension = archivo.originalname.split('.').pop().toLowerCase();
    if (EXTENSIONES.includes(extension)) return cb(null, true);
    cb(new HttpError(400, 'El archivo debe ser .csv, .xlsx o .xls'));
  },
});

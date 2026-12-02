import { HttpError } from '../utils/httpError.js';

export const rutaNoEncontrada = (req, res) => {
  res.status(404).json({ mensaje: `Ruta no encontrada: ${req.method} ${req.originalUrl}` });
};

export const manejarErrores = (err, req, res, next) => {
  if (err instanceof HttpError) {
    return res.status(err.status).json({ mensaje: err.message });
  }
  if (err.name === 'ValidationError') {
    const mensajes = Object.values(err.errors).map((e) => e.message);
    return res.status(400).json({ mensaje: mensajes.join('. ') });
  }
  if (err.name === 'CastError') {
    return res.status(400).json({ mensaje: `Valor inválido para ${err.path}` });
  }
  if (err.code === 11000) {
    const campo = Object.keys(err.keyValue ?? {})[0] ?? 'campo';
    return res.status(409).json({ mensaje: `Ya existe un registro con ese ${campo}` });
  }
  if (err.name === 'MulterError') {
    const mensaje = err.code === 'LIMIT_FILE_SIZE' ? 'El archivo pesa más de 5 MB' : err.message;
    return res.status(400).json({ mensaje });
  }
  if (err.type === 'entity.parse.failed') {
    return res.status(400).json({ mensaje: 'El cuerpo de la petición no es un JSON válido' });
  }

  console.error(err);
  res.status(500).json({ mensaje: 'Error interno del servidor' });
};

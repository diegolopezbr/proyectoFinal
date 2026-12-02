import jwt from 'jsonwebtoken';
import Empleado from '../models/Empleado.js';
import { HttpError } from '../utils/httpError.js';

export const verificarToken = async (req, res, next) => {
  const [tipo, token] = (req.headers.authorization ?? '').split(' ');
  if (tipo !== 'Bearer' || !token) throw new HttpError(401, 'Inicia sesión para continuar');

  let datos;
  try {
    datos = jwt.verify(token, process.env.JWT_SECRET);
  } catch {
    throw new HttpError(401, 'Tu sesión expiró, vuelve a iniciar sesión');
  }

  const empleado = await Empleado.findById(datos.id);
  if (!empleado) throw new HttpError(401, 'Tu usuario ya no existe, vuelve a iniciar sesión');

  req.usuario = empleado;
  next();
};

export const permitirRoles =
  (...roles) =>
  (req, res, next) => {
    if (!roles.includes(req.usuario?.rol)) {
      throw new HttpError(403, 'No tienes permiso para esta acción');
    }
    next();
  };

export const soloAdmin = permitirRoles('administrador');
export const soloOperador = permitirRoles('operador');

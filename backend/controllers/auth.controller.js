import jwt from 'jsonwebtoken';
import Empleado from '../models/Empleado.js';
import { HttpError } from '../utils/httpError.js';

export const perfil = (empleado) => ({
  id: empleado._id,
  numero: empleado.numero,
  nombre: empleado.nombre,
  apellido: empleado.apellido,
  turno: empleado.turno,
  rol: empleado.rol,
});

export const login = async (req, res) => {
  const { numero, password } = req.body ?? {};
  if (!numero || !password) {
    throw new HttpError(400, 'Escribe tu número de empleado y tu contraseña');
  }

  const numeroEmpleado = Number(numero);
  const empleado = Number.isInteger(numeroEmpleado)
    ? await Empleado.findOne({ numero: numeroEmpleado }).select('+password')
    : null;

  if (!empleado || !(await empleado.compararPassword(String(password)))) {
    throw new HttpError(401, 'Número de empleado o contraseña incorrectos');
  }

  const token = jwt.sign({ id: empleado._id, rol: empleado.rol }, process.env.JWT_SECRET, {
    expiresIn: process.env.JWT_EXPIRA || '8h',
  });

  res.json({ token, usuario: perfil(empleado) });
};

export const obtenerPerfil = (req, res) => {
  res.json(perfil(req.usuario));
};

import Empleado from '../models/Empleado.js';
import { HttpError } from '../utils/httpError.js';

const CAMPOS = ['numero', 'nombre', 'apellido', 'turno', 'rol'];

export const listarEmpleados = async (req, res) => {
  const empleados = await Empleado.find().sort({ numero: 1 });
  res.json(empleados);
};

export const crearEmpleado = async (req, res) => {
  const datos = req.body ?? {};
  const nuevo = { password: datos.password };
  for (const campo of CAMPOS) if (datos[campo] !== undefined) nuevo[campo] = datos[campo];

  const empleado = await Empleado.create(nuevo);
  res.status(201).json(empleado);
};

export const actualizarEmpleado = async (req, res) => {
  const datos = req.body ?? {};
  const empleado = await Empleado.findById(req.params.id);
  if (!empleado) throw new HttpError(404, 'Empleado no encontrado');

  const esElMismo = empleado._id.equals(req.usuario._id);
  if (esElMismo && datos.rol && datos.rol !== 'administrador') {
    throw new HttpError(400, 'No puedes quitarte el rol de administrador a ti mismo');
  }

  for (const campo of CAMPOS) if (datos[campo] !== undefined) empleado[campo] = datos[campo];
  if (datos.password) empleado.password = datos.password;

  await empleado.save();
  res.json(empleado);
};

export const eliminarEmpleado = async (req, res) => {
  if (req.usuario._id.equals(req.params.id)) {
    throw new HttpError(400, 'No puedes eliminar tu propio usuario');
  }
  const empleado = await Empleado.findByIdAndDelete(req.params.id);
  if (!empleado) throw new HttpError(404, 'Empleado no encontrado');
  res.json({ mensaje: `Empleado ${empleado.numero} eliminado` });
};

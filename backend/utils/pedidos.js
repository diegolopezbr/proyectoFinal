import Pedido from '../models/Pedido.js';
import Etiqueta from '../models/Etiqueta.js';
import { HttpError } from './httpError.js';
import { siguienteCajaLibre, piezasDeCaja, calcularEstatus } from './cajas.js';

export const siguienteCaja = async (pedidoId) => {
  const pedido = await Pedido.findById(pedidoId).populate('cliente producto');
  if (!pedido) throw new HttpError(404, 'Pedido no encontrado');

  const usadas = await Etiqueta.distinct('caja', { pedido: pedido._id });
  const caja = siguienteCajaLibre(usadas, pedido.totalCajas);
  if (caja === null) {
    throw new HttpError(409, `El pedido ${pedido.numero} ya tiene sus ${pedido.totalCajas} etiquetas`);
  }

  return { pedido, caja, piezas: piezasDeCaja(caja, pedido.cantidad, pedido.piezasPorCaja) };
};

export const actualizarAvance = async (pedidoId) => {
  const pedido = await Pedido.findById(pedidoId);
  if (!pedido) return null;
  pedido.cajasGeneradas = await Etiqueta.countDocuments({ pedido: pedido._id });
  pedido.estatus = calcularEstatus(pedido.cajasGeneradas, pedido.totalCajas);
  await pedido.save();
  return pedido;
};

const esperar = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

export const conReintento = async (funcion, intentos = 10) => {
  for (let intento = 1; ; intento++) {
    try {
      return await funcion();
    } catch (error) {
      if (error?.code !== 11000 || intento >= intentos) throw error;
      await esperar(Math.random() * 30 * intento);
    }
  }
};

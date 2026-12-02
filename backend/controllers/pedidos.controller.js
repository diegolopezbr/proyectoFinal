import Pedido from '../models/Pedido.js';
import Cliente from '../models/Cliente.js';
import Producto from '../models/Producto.js';
import Etiqueta from '../models/Etiqueta.js';
import { HttpError } from '../utils/httpError.js';
import { filaPedido } from '../utils/formatos.js';
import { siguienteCaja } from '../utils/pedidos.js';
import { calcularTotalCajas, piezasPorCajaDefault } from '../utils/cajas.js';
import { leerFilasDeArchivo } from '../utils/excel.js';
import { normalizarFilasPedidos } from '../utils/normalizarPedidos.js';

export const listarPedidos = async (req, res) => {
  const filtro = {};
  if (req.query.cliente) filtro.cliente = req.query.cliente;
  if (req.query.estatus) filtro.estatus = req.query.estatus;
  if (req.query.disponibles === 'true') filtro.estatus = { $ne: 'terminado' };

  const pedidos = await Pedido.find(filtro).sort({ numero: 1 }).populate('cliente producto');
  res.json(pedidos.map(filaPedido));
};

export const obtenerPedido = async (req, res) => {
  const pedido = await Pedido.findById(req.params.id).populate('cliente producto');
  if (!pedido) throw new HttpError(404, 'Pedido no encontrado');
  res.json(filaPedido(pedido));
};

export const verSiguienteCaja = async (req, res) => {
  const { pedido, caja, piezas } = await siguienteCaja(req.params.id);
  res.json({ pedido: filaPedido(pedido), caja, piezas });
};

export const importarPedidos = async (req, res) => {
  if (!req.file) throw new HttpError(400, 'Adjunta un archivo .csv o .xlsx en el campo "archivo"');

  let filas;
  try {
    filas = leerFilasDeArchivo(req.file);
  } catch {
    throw new HttpError(400, 'No se pudo leer el archivo. Revisa que sea un Excel o CSV válido');
  }
  if (!filas.length) throw new HttpError(400, 'El archivo no tiene filas');

  const { validas, errores, columnasFaltantes } = normalizarFilasPedidos(filas);
  if (columnasFaltantes.length) {
    throw new HttpError(400, `Al archivo le faltan las columnas: ${columnasFaltantes.join(', ')}`);
  }

  const creados = [];
  const omitidos = [];

  for (const fila of validas) {
    if (await Pedido.exists({ numero: fila.numero })) {
      omitidos.push(fila.numero);
      continue;
    }

    const cliente =
      fila.clienteClave !== null
        ? await Cliente.findOneAndUpdate(
            { clave: fila.clienteClave },
            { $set: { nombre: fila.cliente } },
            { upsert: true, returnDocument: 'after' }
          )
        : await Cliente.findOneAndUpdate(
            { nombre: fila.cliente },
            { $setOnInsert: { nombre: fila.cliente } },
            { upsert: true, returnDocument: 'after' }
          );

    const producto = await Producto.findOneAndUpdate(
      { nombre: fila.producto },
      { $setOnInsert: { nombre: fila.producto } },
      { upsert: true, returnDocument: 'after' }
    );

    const piezasPorCaja = fila.piezasPorCaja ?? piezasPorCajaDefault();
    await Pedido.create({
      numero: fila.numero,
      cliente: cliente._id,
      producto: producto._id,
      cantidad: fila.cantidad,
      piezasPorCaja,
      totalCajas: calcularTotalCajas(fila.cantidad, piezasPorCaja),
      fecha: fila.fecha ?? new Date(),
    });
    creados.push(fila.numero);
  }

  res.status(201).json({
    mensaje: `${creados.length} pedidos importados, ${omitidos.length} ya existían, ${errores.length} filas con error`,
    creados,
    omitidos,
    errores,
  });
};

export const eliminarPedido = async (req, res) => {
  const pedido = await Pedido.findById(req.params.id);
  if (!pedido) throw new HttpError(404, 'Pedido no encontrado');

  const tieneEtiquetas = await Etiqueta.exists({ pedido: pedido._id });
  if (pedido.estatus !== 'no iniciado' || tieneEtiquetas) {
    throw new HttpError(409, 'Solo se pueden eliminar pedidos con estatus "no iniciado"');
  }

  await pedido.deleteOne();
  res.json({ mensaje: `Pedido ${pedido.numero} eliminado` });
};

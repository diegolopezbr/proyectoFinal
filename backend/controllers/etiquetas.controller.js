import Etiqueta from '../models/Etiqueta.js';
import Bitacora from '../models/Bitacora.js';
import { siguienteNumero } from '../models/Contador.js';
import { HttpError } from '../utils/httpError.js';
import { POPULATE_ETIQUETA, filaEtiqueta, puedeEliminar, nombreDe } from '../utils/formatos.js';
import { siguienteCaja, actualizarAvance, conReintento } from '../utils/pedidos.js';
import { inicioTurno } from '../utils/turnos.js';
import { generarPdfEtiqueta, enviarPdf } from '../utils/pdfEtiqueta.js';
import { crearExcel, enviarExcel } from '../utils/excel.js';
import { formatearFecha } from '../utils/fechas.js';

const registrar = (accion, etiqueta, usuario, detalle = '') =>
  Bitacora.create({ accion, etiqueta: etiqueta.numero, empleado: usuario._id, detalle });

const buscarEtiqueta = async (id) => {
  const etiqueta = await Etiqueta.findById(id).populate(POPULATE_ETIQUETA);
  if (!etiqueta) throw new HttpError(404, 'Etiqueta no encontrada');
  return etiqueta;
};

export const listarEtiquetas = async (req, res) => {
  const filtro = {};
  if (req.query.pedido) filtro.pedido = req.query.pedido;
  if (req.query.turno === 'actual') {
    filtro.empleado = req.usuario._id;
    filtro.fecha = { $gte: inicioTurno(req.usuario.turno) };
  }

  const etiquetas = await Etiqueta.find(filtro).sort({ fecha: -1 }).populate(POPULATE_ETIQUETA);
  res.json(etiquetas.map((e) => filaEtiqueta(e)));
};

export const obtenerEtiqueta = async (req, res) => {
  const etiqueta = await buscarEtiqueta(req.params.id);
  res.json(filaEtiqueta(etiqueta));
};

export const vistaPrevia = async (req, res) => {
  if (!req.query.pedido) throw new HttpError(400, 'Indica el pedido: ?pedido=<id>');
  const { pedido, caja, piezas } = await siguienteCaja(req.query.pedido);

  const pdf = await generarPdfEtiqueta(
    {
      numero: null,
      pedido: pedido.numero,
      cliente: pedido.cliente?.nombre,
      producto: pedido.producto?.nombre,
      caja,
      totalCajas: pedido.totalCajas,
      piezas,
      fecha: new Date(),
      empleado: nombreDe(req.usuario),
    }
  );
  enviarPdf(res, pdf, 'vista-previa.pdf');
};

export const crearEtiqueta = async (req, res) => {
  const { pedido: pedidoId } = req.body ?? {};
  if (!pedidoId) throw new HttpError(400, 'Selecciona un pedido');

  const etiqueta = await conReintento(async () => {
    const { pedido, caja, piezas } = await siguienteCaja(pedidoId);
    const numero = await siguienteNumero('etiqueta');
    return Etiqueta.create({ numero, pedido: pedido._id, caja, piezas, empleado: req.usuario._id });
  });

  await actualizarAvance(etiqueta.pedido);
  await registrar('creada', etiqueta, req.usuario, `Caja ${etiqueta.caja}, ${etiqueta.piezas} piezas`);

  await etiqueta.populate(POPULATE_ETIQUETA);
  res.status(201).json(filaEtiqueta(etiqueta));
};

export const pdfEtiqueta = async (req, res) => {
  const etiqueta = await buscarEtiqueta(req.params.id);
  const pdf = await generarPdfEtiqueta(filaEtiqueta(etiqueta));
  enviarPdf(res, pdf, `etiqueta-${etiqueta.numero}.pdf`);
};

export const reimprimirEtiqueta = async (req, res) => {
  const etiqueta = await buscarEtiqueta(req.params.id);
  etiqueta.reimpresiones += 1;
  await etiqueta.save();
  await registrar('reimpresa', etiqueta, req.usuario, `Reimpresión #${etiqueta.reimpresiones}`);

  const pdf = await generarPdfEtiqueta(filaEtiqueta(etiqueta));
  enviarPdf(res, pdf, `etiqueta-${etiqueta.numero}.pdf`);
};

export const editarEtiqueta = async (req, res) => {
  const { pedido: nuevoPedidoId } = req.body ?? {};
  if (!nuevoPedidoId) throw new HttpError(400, 'Indica el nuevo pedido');

  const etiqueta = await buscarEtiqueta(req.params.id);
  const anterior = { id: etiqueta.pedido?._id, numero: etiqueta.pedido?.numero, caja: etiqueta.caja };

  if (String(anterior.id) === String(nuevoPedidoId)) {
    return res.json(filaEtiqueta(etiqueta));
  }

  let nuevoPedido;
  await conReintento(async () => {
    const { pedido, caja, piezas } = await siguienteCaja(nuevoPedidoId);
    nuevoPedido = pedido;
    etiqueta.pedido = pedido._id;
    etiqueta.caja = caja;
    etiqueta.piezas = piezas;
    await etiqueta.save();
  });

  if (anterior.id) await actualizarAvance(anterior.id);
  await actualizarAvance(nuevoPedido._id);
  await registrar(
    'editada',
    etiqueta,
    req.usuario,
    `Pedido ${anterior.numero} caja ${anterior.caja} -> pedido ${nuevoPedido.numero} caja ${etiqueta.caja}`
  );

  const actualizada = await buscarEtiqueta(etiqueta._id);
  res.json(filaEtiqueta(actualizada));
};

export const eliminarEtiqueta = async (req, res) => {
  const etiqueta = await buscarEtiqueta(req.params.id);
  if (!puedeEliminar(etiqueta, req.usuario)) {
    throw new HttpError(403, 'Solo puedes eliminar etiquetas que generaste en tu turno actual');
  }

  await etiqueta.deleteOne();
  if (etiqueta.pedido) await actualizarAvance(etiqueta.pedido._id);
  await registrar(
    'eliminada',
    etiqueta,
    req.usuario,
    `Pedido ${etiqueta.pedido?.numero}, caja ${etiqueta.caja}, ${etiqueta.piezas} piezas`
  );

  res.json({ mensaje: `Etiqueta ${etiqueta.numero} eliminada` });
};

export const COLUMNAS_ETIQUETAS = ['Id etiqueta', 'Pedido', 'Cliente', 'Producto', 'Caja', 'Piezas', 'Fecha', 'Generó'];

export const filaExcelEtiqueta = (f) => ({
  'Id etiqueta': f.numero,
  Pedido: f.pedido,
  Cliente: f.cliente,
  Producto: f.producto,
  Caja: `${f.caja} de ${f.totalCajas}`,
  Piezas: f.piezas,
  Fecha: formatearFecha(f.fecha),
  Generó: f.empleado,
});

export const exportarEtiquetas = async (req, res) => {
  const etiquetas = await Etiqueta.find().sort({ numero: 1 }).populate(POPULATE_ETIQUETA);
  const filas = etiquetas.map((e) => filaExcelEtiqueta(filaEtiqueta(e)));
  const buffer = crearExcel([{ nombre: 'Etiquetas', columnas: COLUMNAS_ETIQUETAS, filas }]);
  const hoy = new Date().toISOString().slice(0, 10);
  enviarExcel(res, buffer, `etiquetas-${hoy}.xlsx`);
};

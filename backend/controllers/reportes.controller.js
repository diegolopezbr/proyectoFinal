import Etiqueta from '../models/Etiqueta.js';
import Pedido from '../models/Pedido.js';
import { POPULATE_ETIQUETA, filaEtiqueta, filaPedido, nombreDe } from '../utils/formatos.js';
import { inicioTurno } from '../utils/turnos.js';
import { crearExcel, enviarExcel } from '../utils/excel.js';
import { formatearFecha } from '../utils/fechas.js';
import { COLUMNAS_ETIQUETAS, filaExcelEtiqueta } from './etiquetas.controller.js';

const datosTurno = async (usuario) => {
  const desde = inicioTurno(usuario.turno);
  const etiquetas = await Etiqueta.find({ empleado: usuario._id, fecha: { $gte: desde } })
    .sort({ fecha: 1 })
    .populate(POPULATE_ETIQUETA);
  const filas = etiquetas.map((e) => filaEtiqueta(e));

  const cajasPorPedido = new Map();
  for (const e of etiquetas) {
    if (!e.pedido) continue;
    const id = String(e.pedido._id);
    cajasPorPedido.set(id, (cajasPorPedido.get(id) ?? 0) + 1);
  }

  const pedidos = await Pedido.find({ _id: { $in: [...cajasPorPedido.keys()] } })
    .sort({ numero: 1 })
    .populate('cliente producto');

  return {
    empleado: { numero: usuario.numero, nombre: nombreDe(usuario), turno: usuario.turno },
    desde,
    totales: { etiquetas: filas.length, piezas: filas.reduce((suma, f) => suma + f.piezas, 0) },
    etiquetas: filas,
    pedidos: pedidos.map((p) => ({ ...filaPedido(p), cajasEnTurno: cajasPorPedido.get(String(p._id)) })),
  };
};

export const reporteTurnoExcel = async (req, res) => {
  const datos = await datosTurno(req.usuario);

  const resumen = [
    { Concepto: 'Empleado', Valor: `${datos.empleado.numero} - ${datos.empleado.nombre}` },
    { Concepto: 'Turno', Valor: datos.empleado.turno },
    { Concepto: 'Desde', Valor: formatearFecha(datos.desde) },
    { Concepto: 'Generado', Valor: formatearFecha(new Date()) },
    { Concepto: 'Etiquetas impresas', Valor: datos.totales.etiquetas },
    { Concepto: 'Piezas', Valor: datos.totales.piezas },
  ];

  const columnasAvance = ['Pedido', 'Cliente', 'Producto', 'Cantidad', 'Cajas en mi turno', 'Cajas hechas', 'Cajas totales', 'Avance %', 'Estatus'];
  const avance = datos.pedidos.map((p) => ({
    Pedido: p.numero,
    Cliente: p.cliente,
    Producto: p.producto,
    Cantidad: p.cantidad,
    'Cajas en mi turno': p.cajasEnTurno,
    'Cajas hechas': p.cajasGeneradas,
    'Cajas totales': p.totalCajas,
    'Avance %': p.porcentaje,
    Estatus: p.estatus,
  }));

  const buffer = crearExcel([
    { nombre: 'Resumen', columnas: ['Concepto', 'Valor'], filas: resumen },
    { nombre: 'Etiquetas', columnas: COLUMNAS_ETIQUETAS, filas: datos.etiquetas.map(filaExcelEtiqueta) },
    { nombre: 'Avance de pedidos', columnas: columnasAvance, filas: avance },
  ]);

  const hoy = new Date().toISOString().slice(0, 10);
  enviarExcel(res, buffer, `reporte-turno-${datos.empleado.numero}-${hoy}.xlsx`);
};

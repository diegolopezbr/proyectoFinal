import { inicioTurno } from './turnos.js';

export const POPULATE_ETIQUETA = [
  { path: 'pedido', populate: [{ path: 'cliente' }, { path: 'producto' }] },
  { path: 'empleado' },
];

const nombreCompleto = (empleado) => (empleado ? `${empleado.nombre} ${empleado.apellido}` : '—');

export const puedeEliminar = (etiqueta, usuario) => {
  if (!usuario || usuario.rol !== 'operador') return false;
  const autor = etiqueta.empleado?._id ?? etiqueta.empleado;
  return String(autor) === String(usuario._id) && etiqueta.fecha >= inicioTurno(usuario.turno);
};

export const filaEtiqueta = (etiqueta) => {
  const pedido = etiqueta.pedido;
  return {
    _id: etiqueta._id,
    numero: etiqueta.numero,
    pedidoId: pedido?._id ?? null,
    pedido: pedido?.numero ?? null,
    cliente: pedido?.cliente?.nombre ?? '—',
    producto: pedido?.producto?.nombre ?? '—',
    caja: etiqueta.caja,
    totalCajas: pedido?.totalCajas ?? null,
    piezas: etiqueta.piezas,
    fecha: etiqueta.fecha,
    empleado: nombreCompleto(etiqueta.empleado),
    empleadoNumero: etiqueta.empleado?.numero ?? null,
    reimpresiones: etiqueta.reimpresiones,
  };
};

export const filaPedido = (pedido) => ({
  _id: pedido._id,
  numero: pedido.numero,
  clienteId: pedido.cliente?._id ?? null,
  clienteClave: pedido.cliente?.clave ?? null,
  cliente: pedido.cliente?.nombre ?? '—',
  productoId: pedido.producto?._id ?? null,
  producto: pedido.producto?.nombre ?? '—',
  cantidad: pedido.cantidad,
  piezasPorCaja: pedido.piezasPorCaja,
  totalCajas: pedido.totalCajas,
  cajasGeneradas: pedido.cajasGeneradas,
  porcentaje: pedido.porcentaje,
  estatus: pedido.estatus,
  fecha: pedido.fecha,
});

export const nombreDe = nombreCompleto;

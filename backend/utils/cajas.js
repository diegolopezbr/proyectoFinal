export const piezasPorCajaDefault = () => {
  const valor = Number(process.env.PIEZAS_POR_CAJA);
  return Number.isInteger(valor) && valor > 0 ? valor : 50;
};

export const calcularTotalCajas = (cantidad, piezasPorCaja) => Math.ceil(cantidad / piezasPorCaja);

export const piezasDeCaja = (caja, cantidad, piezasPorCaja) => {
  const total = calcularTotalCajas(cantidad, piezasPorCaja);
  if (caja < total) return piezasPorCaja;
  return cantidad - piezasPorCaja * (total - 1);
};

export const siguienteCajaLibre = (cajasUsadas, totalCajas) => {
  const usadas = new Set(cajasUsadas);
  for (let caja = 1; caja <= totalCajas; caja++) {
    if (!usadas.has(caja)) return caja;
  }
  return null;
};

export const calcularEstatus = (generadas, totalCajas) => {
  if (generadas <= 0) return 'no iniciado';
  if (generadas >= totalCajas) return 'terminado';
  return 'progreso';
};

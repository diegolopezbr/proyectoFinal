const quitarAcentos = (texto) => texto.normalize('NFD').replace(/[\u0300-\u036f]/g, '');

const normalizarEncabezado = (texto) =>
  quitarAcentos(String(texto)).trim().toLowerCase().replace(/[^a-z0-9]+/g, '_').replace(/^_|_$/g, '');

const ALIAS = {
  numero: ['id_pedido', 'pedido', 'numero_pedido', 'no_pedido', 'num_pedido'],
  clienteClave: ['id_cliente', 'clave_cliente', 'numero_cliente', 'cliente_id'],
  cliente: ['cliente', 'nombre_cliente', 'razon_social'],
  producto: ['producto', 'color', 'nombre_producto'],
  cantidad: ['cantidad', 'piezas', 'cantidad_piezas'],
  fecha: ['fecha', 'fecha_pedido'],
  piezasPorCaja: ['piezas_por_caja', 'piezas_caja'],
};

const OBLIGATORIAS = ['numero', 'cliente', 'producto', 'cantidad'];

const aEntero = (valor) => {
  if (typeof valor === 'number') return Number.isInteger(valor) ? valor : NaN;
  const texto = String(valor).trim().replace(/,/g, '');
  return /^\d+$/.test(texto) ? Number(texto) : NaN;
};

const aFecha = (valor) => {
  if (valor instanceof Date) return Number.isNaN(valor.getTime()) ? undefined : valor;
  const texto = String(valor).trim();
  const dma = texto.match(/^(\d{1,2})[/-](\d{1,2})[/-](\d{4})/);
  if (dma) {
    const [, dia, mes, anio] = dma.map(Number);
    const fecha = new Date(anio, mes - 1, dia, 12);
    return fecha.getMonth() === mes - 1 ? fecha : undefined;
  }
  const fecha = new Date(texto);
  return Number.isNaN(fecha.getTime()) ? undefined : fecha;
};

export const capitalizar = (texto) => {
  const limpio = String(texto).trim().replace(/\s+/g, ' ');
  return limpio.charAt(0).toUpperCase() + limpio.slice(1).toLowerCase();
};

export const normalizarFilasPedidos = (filas) => {
  const validas = [];
  const errores = [];

  if (!filas.length) {
    return { validas, errores, columnasFaltantes: [] };
  }

  const encabezados = new Set(Object.keys(filas[0]).map(normalizarEncabezado));
  const columnasFaltantes = OBLIGATORIAS.filter((campo) => !ALIAS[campo].some((a) => encabezados.has(a))).map(
    (campo) => ALIAS[campo][0]
  );
  if (columnasFaltantes.length) {
    return { validas, errores, columnasFaltantes };
  }

  const vistos = new Set();

  filas.forEach((filaCruda, i) => {
    const numeroFila = i + 2;

    const fila = {};
    for (const [clave, valor] of Object.entries(filaCruda)) fila[normalizarEncabezado(clave)] = valor;

    const tomar = (campo) => {
      for (const alias of ALIAS[campo]) {
        if (fila[alias] !== undefined && String(fila[alias]).trim() !== '') return fila[alias];
      }
      return '';
    };

    if (Object.values(fila).every((v) => String(v).trim() === '')) return;

    const problemas = [];

    const numero = aEntero(tomar('numero'));
    if (!(numero > 0)) problemas.push('id_pedido debe ser un entero mayor que 0');
    else if (vistos.has(numero)) problemas.push(`el pedido ${numero} está repetido en el archivo`);

    const claveCruda = tomar('clienteClave');
    const clienteClave = claveCruda === '' ? null : aEntero(claveCruda);
    if (clienteClave !== null && !(clienteClave > 0)) problemas.push('id_cliente debe ser un entero mayor que 0');

    const cliente = String(tomar('cliente')).trim();
    if (!cliente) problemas.push('falta el cliente');

    const productoCrudo = String(tomar('producto')).trim();
    if (!productoCrudo) problemas.push('falta el producto');

    const cantidad = aEntero(tomar('cantidad'));
    if (!(cantidad > 0)) problemas.push('la cantidad debe ser un entero mayor que 0');

    const ppcCrudo = tomar('piezasPorCaja');
    const piezasPorCaja = ppcCrudo === '' ? null : aEntero(ppcCrudo);
    if (piezasPorCaja !== null && !(piezasPorCaja > 0)) problemas.push('piezas_por_caja debe ser un entero mayor que 0');

    const fechaCruda = tomar('fecha');
    const fecha = fechaCruda === '' ? null : aFecha(fechaCruda);
    if (fecha === undefined) problemas.push('la fecha no es válida (usa dd/mm/aaaa)');

    if (problemas.length) {
      errores.push({ fila: numeroFila, pedido: numero > 0 ? numero : null, mensaje: problemas.join('; ') });
      return;
    }

    vistos.add(numero);
    validas.push({
      numero,
      clienteClave,
      cliente,
      producto: capitalizar(productoCrudo),
      cantidad,
      piezasPorCaja,
      fecha,
    });
  });

  return { validas, errores, columnasFaltantes: [] };
};

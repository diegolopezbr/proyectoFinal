import { PDFDocument, StandardFonts, rgb } from 'pdf-lib';

const ANCHO = 360;
const ALTO = 300;

const AZUL = rgb(0.07, 0.42, 0.89);
const MARINO = rgb(0.06, 0.1, 0.3);
const GRIS_AZUL = rgb(0.33, 0.39, 0.5);
const LINEA = rgb(0.82, 0.85, 0.9);

const limpiar = (texto) =>
  String(texto ?? '')
    .normalize('NFC')
    .replace(/[^\x20-\x7E\u00A0-\u00FF–—…‘’“”•]/g, '?');

const ajustarTexto = (texto, fuente, anchoMax, tamMax, tamMin = 8) => {
  let tam = tamMax;
  while (tam > tamMin && fuente.widthOfTextAtSize(texto, tam) > anchoMax) tam -= 0.5;
  let final = texto;
  if (fuente.widthOfTextAtSize(final, tam) > anchoMax) {
    while (final.length > 1 && fuente.widthOfTextAtSize(`${final}…`, tam) > anchoMax) final = final.slice(0, -1);
    final = `${final}…`;
  }
  return { texto: final, tam };
};

const rectRedondeado = (x, y, w, h, r) =>
  `M ${x + r} ${y} H ${x + w - r} Q ${x + w} ${y} ${x + w} ${y + r} V ${y + h - r} Q ${x + w} ${y + h} ${x + w - r} ${y + h} ` +
  `H ${x + r} Q ${x} ${y + h} ${x} ${y + h - r} V ${y + r} Q ${x} ${y} ${x + r} ${y} Z`;

const dibujarPluma = (pagina, x, y, rotacion) => {
  const opciones = { x, y, rotate: { type: 'degrees', angle: rotacion } };
  pagina.drawSvgPath('M 0 4 L 78 4 L 78 12 L 0 12 Z', { ...opciones, color: rgb(0.86, 0.9, 0.96), borderColor: rgb(0.62, 0.7, 0.82), borderWidth: 0.6 });
  pagina.drawSvgPath('M 3 7 L 76 7 L 76 9 L 3 9 Z', { ...opciones, color: AZUL, opacity: 0.85 });
  pagina.drawSvgPath('M 52 2 L 82 2 L 84 8 L 82 14 L 52 14 Z', { ...opciones, color: AZUL });
  pagina.drawSvgPath('M 0 4 L -12 7 L -16 8 L -12 9 L 0 12 Z', { ...opciones, color: rgb(0.75, 0.78, 0.82) });
};

export const generarPdfEtiqueta = async (datos) => {
  const pdf = await PDFDocument.create();
  pdf.setTitle(`Etiqueta ${datos.numero ?? ''}`);
  pdf.setAuthor('Empresa BIC control de etiquetas');

  const pagina = pdf.addPage([ANCHO, ALTO]);
  const normal = await pdf.embedFont(StandardFonts.Helvetica);
  const negrita = await pdf.embedFont(StandardFonts.HelveticaBold);

  const texto = (contenido, x, y, { fuente = normal, tam = 10, color = MARINO } = {}) =>
    pagina.drawText(limpiar(contenido), { x, y, size: tam, font: fuente, color });

  const textoEspaciado = (contenido, x, y, tam, espacio, color) => {
    let posX = x;
    for (const letra of limpiar(contenido)) {
      pagina.drawText(letra, { x: posX, y, size: tam, font: normal, color });
      posX += normal.widthOfTextAtSize(letra, tam) + espacio;
    }
  };

  pagina.drawSvgPath(rectRedondeado(10, 10, ANCHO - 20, ALTO - 20, 10), {
    x: 0,
    y: ALTO,
    borderColor: AZUL,
    borderWidth: 2.5,
    color: rgb(1, 1, 1),
  });

  texto('Etiqueta de producción', 26, ALTO - 48, { fuente: negrita, tam: 20 });
  textoEspaciado('LAPICERAS BIC', 27, ALTO - 66, 10, 1.6, GRIS_AZUL);
  pagina.drawRectangle({ x: 27, y: ALTO - 80, width: 34, height: 2.5, color: AZUL });

  dibujarPluma(pagina, 246, ALTO - 84, 30);
  dibujarPluma(pagina, 262, ALTO - 92, 30);
  pagina.drawSvgPath('M 0 6 C 6 -2 10 10 16 2 C 20 -3 22 8 28 4 L 40 3', {
    x: 290,
    y: ALTO - 98,
    borderColor: AZUL,
    borderWidth: 1.4,
  });

  const renglones = [
    ['Caja:', datos.caja],
    ['Piezas:', datos.piezas],
    ['Producto:', datos.producto],
    ['Cliente:', datos.cliente],
    ['Pedido:', datos.pedido],
  ];
  const xValor = 112;
  const anchoValor = ANCHO - 26 - xValor;
  let y = ALTO - 108;
  for (const [etiqueta, valor] of renglones) {
    texto(etiqueta, 28, y, { tam: 12, color: GRIS_AZUL });
    const ajuste = ajustarTexto(limpiar(valor), negrita, anchoValor, 14);
    texto(ajuste.texto, xValor, y, { fuente: negrita, tam: ajuste.tam });
    pagina.drawLine({ start: { x: 26, y: y - 10 }, end: { x: ANCHO - 26, y: y - 10 }, thickness: 0.8, color: LINEA });
    y -= 31;
  }

  return Buffer.from(await pdf.save());
};

export const enviarPdf = (res, buffer, nombreArchivo) => {
  res.setHeader('Content-Type', 'application/pdf');
  res.setHeader('Content-Disposition', `inline; filename="${nombreArchivo}"`);
  res.send(buffer);
};

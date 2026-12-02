import * as XLSX from 'xlsx';

export const leerFilasDeArchivo = (archivo) => {
  const extension = archivo.originalname.split('.').pop().toLowerCase();

  const libro =
    extension === 'csv'
      ?
        XLSX.read(archivo.buffer.toString('utf8').replace(/^\uFEFF/, ''), { type: 'string', raw: true })
      : XLSX.read(archivo.buffer, { type: 'buffer', cellDates: true });

  const hoja = libro.Sheets[libro.SheetNames[0]];
  if (!hoja) return [];
  return XLSX.utils.sheet_to_json(hoja, { defval: '' });
};

export const crearExcel = (hojas) => {
  const libro = XLSX.utils.book_new();
  for (const { nombre, columnas, filas } of hojas) {
    const hoja = XLSX.utils.json_to_sheet(filas, { header: columnas });
    hoja['!cols'] = columnas.map((columna) => ({
      wch: Math.min(45, Math.max(columna.length, ...filas.map((f) => String(f[columna] ?? '').length)) + 2),
    }));
    XLSX.utils.book_append_sheet(libro, hoja, nombre.slice(0, 31));
  }
  return XLSX.write(libro, { type: 'buffer', bookType: 'xlsx' });
};

export const enviarExcel = (res, buffer, nombreArchivo) => {
  res.setHeader('Content-Type', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet');
  res.setHeader('Content-Disposition', `attachment; filename="${nombreArchivo}"`);
  res.send(buffer);
};

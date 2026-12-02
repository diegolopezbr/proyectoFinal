const formato = () =>
  new Intl.DateTimeFormat('es-MX', {
    timeZone: process.env.TZ || 'America/Mexico_City',
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
    hour12: false,
  });

export const formatearFecha = (fecha) => (fecha ? formato().format(new Date(fecha)).replace(',', '') : '');

export const formatearFecha = (fecha) =>
  fecha
    ? new Date(fecha)
        .toLocaleString('es-MX', {
          day: '2-digit',
          month: '2-digit',
          year: 'numeric',
          hour: '2-digit',
          minute: '2-digit',
          hour12: false,
        })
        .replace(',', '')
    : '';

export const inicioPorRol = (rol) => (rol === 'administrador' ? '/pedidos' : '/generar');

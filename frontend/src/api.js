const URL_API = import.meta.env.VITE_API_URL ?? 'http://api.localhost/api';

export const api = async (ruta, { metodo = 'GET', body, archivo } = {}) => {
  const headers = {};
  const token = localStorage.getItem('token');
  if (token) headers.Authorization = `Bearer ${token}`;

  let cuerpo;
  if (archivo) {
    cuerpo = new FormData();
    cuerpo.append('archivo', archivo);
  } else if (body !== undefined) {
    headers['Content-Type'] = 'application/json';
    cuerpo = JSON.stringify(body);
  }

  let respuesta;
  try {
    respuesta = await fetch(URL_API + ruta, { method: metodo, headers, body: cuerpo });
  } catch {
    throw new Error('No se pudo conectar con el servidor');
  }

  if (respuesta.status === 401 && ruta !== '/auth/login') {
    localStorage.removeItem('token');
    window.dispatchEvent(new Event('sesion-expirada'));
  }

  const tipo = respuesta.headers.get('Content-Type') ?? '';
  if (!respuesta.ok) {
    const datos = tipo.includes('json') ? await respuesta.json() : {};
    throw new Error(datos.mensaje ?? `Error ${respuesta.status}`);
  }
  return tipo.includes('application/json') ? respuesta.json() : respuesta.blob();
};

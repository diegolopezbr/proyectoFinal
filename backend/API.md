# API del Sistema BIC — Referencia para el frontend

Base: `https://api.midominio.com/api` (en local: `http://localhost:3000/api`)

- Todas las rutas, menos `/auth/login` y `/health`, piden el encabezado `Authorization: Bearer <token>`.
- Los errores siempre responden `{ "mensaje": "..." }`, listo para mostrarlo en un Snackbar o Alert.
- Códigos: `400` dato inválido · `401` sin sesión o sesión vencida (mandar al login) · `403` el rol no tiene permiso · `404` no existe · `409` conflicto (pedido completo, pedido ya iniciado, número repetido).
- Las listas regresan **filas planas** (cliente y producto ya vienen como texto). Así funcionan directo en el `DataGrid` de MUI, que ya trae filtro por columna/operador/valor, orden y paginación (RF-20). Usa `getRowId={(f) => f._id}`.

---

## Autenticación

| Método | Ruta | Rol | Body | Respuesta |
|---|---|---|---|---|
| POST | `/auth/login` | — | `{ numero, password }` | `{ token, usuario: { id, numero, nombre, apellido, turno, rol } }` |
| GET | `/auth/perfil` | ambos | — | `{ id, numero, nombre, apellido, turno, rol }` |

`rol` es `"operador"` o `"administrador"`: con eso el front decide qué menú mostrar (RF-02) y escribe arriba del menú el nombre y el rol (RF-03).

## Catálogos (desplegables de Generar etiqueta)

| Método | Ruta | Rol | Notas |
|---|---|---|---|
| GET | `/clientes?disponibles=true` | ambos | Solo clientes con pedidos sin terminar |
| GET | `/productos` | ambos | |

## Pedidos

| Método | Ruta | Rol | Notas |
|---|---|---|---|
| GET | `/pedidos` | ambos | Filtros: `?cliente=<id>`, `?disponibles=true` (sin terminados), `?estatus=progreso` |
| GET | `/pedidos/:id` | ambos | |
| GET | `/pedidos/:id/siguiente-caja` | ambos | `{ pedido, caja, piezas }`: lo que tendrá la siguiente etiqueta. `409` si ya está completo |
| POST | `/pedidos/importar` | admin | `multipart/form-data`, campo **`archivo`** (.csv/.xlsx/.xls, máx. 5 MB) |
| DELETE | `/pedidos/:id` | admin | Solo si está `no iniciado` (si no, `409`) |

Fila de pedido:

```json
{ "_id": "...", "numero": 1, "clienteId": "...", "clienteClave": 1, "cliente": "Papelería El Lápiz",
  "productoId": "...", "producto": "Azul", "cantidad": 150, "piezasPorCaja": 50, "totalCajas": 3,
  "cajasGeneradas": 1, "porcentaje": 33, "estatus": "progreso", "fecha": "2026-12-02T15:00:00.000Z" }
```

Columnas del archivo a importar: `id_pedido, id_cliente, cliente, producto, cantidad` (opcionales: `fecha` en dd/mm/aaaa, `piezas_por_caja`). Respuesta:

```json
{ "mensaje": "14 pedidos importados, 1 ya existían, 0 filas con error",
  "creados": [1, 2], "omitidos": [3], "errores": [{ "fila": 5, "pedido": 4, "mensaje": "la cantidad debe ser un entero mayor que 0" }] }
```

## Etiquetas

| Método | Ruta | Rol | Notas |
|---|---|---|---|
| GET | `/etiquetas` | ambos | Todas. `?turno=actual` = solo las mías de mi turno (pantalla Reimpresiones). `?pedido=<id>` |
| GET | `/etiquetas/vista-previa?pedido=<id>` | operador | **PDF** de la siguiente caja. No guarda nada |
| POST | `/etiquetas` | operador | `{ pedido: <id> }` → crea la etiqueta (caja y piezas automáticas). Responde la fila (`201`) |
| GET | `/etiquetas/:id` | ambos | |
| GET | `/etiquetas/:id/pdf` | ambos | **PDF** para ver. No cuenta como reimpresión |
| POST | `/etiquetas/:id/reimprimir` | ambos | Registra la reimpresión y responde el **PDF** |
| PUT | `/etiquetas/:id` | ambos | `{ pedido: <id> }`: la mueve a otro pedido (cambia cliente y producto) y le toca la siguiente caja libre |
| DELETE | `/etiquetas/:id` | operador | Solo las suyas del turno actual (si no, `403`) |
| GET | `/etiquetas/excel` | admin | Descarga `.xlsx` con todas las etiquetas |

Fila de etiqueta:

```json
{ "_id": "...", "numero": 12, "pedidoId": "...", "pedido": 1, "cliente": "Papelería El Lápiz", "producto": "Azul",
  "caja": 2, "totalCajas": 3, "piezas": 50, "fecha": "...", "empleado": "Alejandro Briseño", "empleadoNumero": 7,
  "reimpresiones": 0 }
```

Si un operador intenta eliminar una etiqueta que no es suya o que no es de su turno, la API responde `403` con el mensaje.

## Reporte del turno (operador)

| Método | Ruta | Notas |
|---|---|---|
| GET | `/reportes/turno/excel` | `.xlsx` con hojas Resumen, Etiquetas y Avance de pedidos |

## Empleados (admin)

| Método | Ruta | Body |
|---|---|---|
| GET | `/empleados` | — |
| POST | `/empleados` | `{ numero, nombre, apellido, turno, rol, password }` |
| PUT | `/empleados/:id` | Los mismos campos. `password` es opcional: si no se manda, no cambia |
| DELETE | `/empleados/:id` | — (no puedes eliminarte a ti mismo) |

`turno`: `Matutino` · `Vespertino` · `Nocturno`. `rol`: `operador` · `administrador`. La contraseña nunca viene en las respuestas.

---

## Ejemplos para el front (React)

### Cliente de la API con el token

```js
// src/api.js
const URL_API = import.meta.env.VITE_API_URL; // ej. https://api.midominio.com/api

export const api = async (ruta, { metodo = 'GET', body, archivo } = {}) => {
  const token = localStorage.getItem('token');
  const opciones = { method: metodo, headers: { Authorization: `Bearer ${token}` } };

  if (archivo) {
    const datos = new FormData();
    datos.append('archivo', archivo);
    opciones.body = datos; // sin Content-Type: el navegador lo pone con el boundary
  } else if (body) {
    opciones.headers['Content-Type'] = 'application/json';
    opciones.body = JSON.stringify(body);
  }

  const respuesta = await fetch(URL_API + ruta, opciones);

  if (respuesta.status === 401) {
    localStorage.removeItem('token');
    window.location.href = '/login';
  }
  if (!respuesta.ok) {
    const { mensaje } = await respuesta.json();
    throw new Error(mensaje);
  }

  const tipo = respuesta.headers.get('Content-Type') ?? '';
  return tipo.includes('application/json') ? respuesta.json() : respuesta.blob();
};
```

### Generar etiqueta: vista previa, y guardar + imprimir con un botón (RF-06, RF-07)

```jsx
// Vista previa en un <iframe>
const pdf = await api(`/etiquetas/vista-previa?pedido=${pedidoId}`);
setUrlVistaPrevia(URL.createObjectURL(pdf));
// <iframe src={urlVistaPrevia} width="100%" height="400" />

// Botón "Guardar e imprimir"
const guardarEImprimir = async () => {
  const etiqueta = await api('/etiquetas', { metodo: 'POST', body: { pedido: pedidoId } });
  const pdf = await api(`/etiquetas/${etiqueta._id}/pdf`);
  imprimirPdf(pdf);
};

// Imprime un PDF sin abrir otra pestaña
const imprimirPdf = (blob) => {
  const iframe = document.createElement('iframe');
  iframe.style.display = 'none';
  iframe.src = URL.createObjectURL(blob);
  iframe.onload = () => iframe.contentWindow.print();
  document.body.appendChild(iframe);
};
```

### Descargar Excel

```js
const descargar = async (ruta, nombre) => {
  const archivo = await api(ruta);
  const enlace = document.createElement('a');
  enlace.href = URL.createObjectURL(archivo);
  enlace.download = nombre;
  enlace.click();
};

descargar('/etiquetas/excel', 'etiquetas.xlsx');
descargar('/reportes/turno/excel', 'reporte-turno.xlsx');
```

### Importar pedidos

```jsx
<input type="file" accept=".csv,.xlsx,.xls"
  onChange={async (e) => {
    const resultado = await api('/pedidos/importar', { metodo: 'POST', archivo: e.target.files[0] });
    alert(resultado.mensaje);
  }} />
```

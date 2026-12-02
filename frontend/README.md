# Sistema BIC — Frontend

Interfaz web del sistema **"Empresa BIC control de etiquetas"**: login por número de empleado y un menú lateral que cambia según el rol.

- **Operador:** Generar etiqueta (con vista previa en PDF y botón *Guardar e imprimir*) y Reimpresiones (imprimir, editar, ver, eliminar y reporte del turno).
- **Administrador:** Pedidos (importar desde Excel/CSV, avance y estatus), Empleados (alta, edición y baja) y Etiquetas (imprimir, editar, ver y exportar a Excel).

**Stack:** React 19, Vite, Material UI y MUI X DataGrid (tablas con filtro, orden y paginación), react-router. La sesión se guarda con Context (`src/context/AuthContext.jsx`) y el token JWT en `localStorage`.

El backend está en la carpeta [`backend/`](../backend) de este mismo repo.

## Correrlo en tu computadora

Necesitas el backend corriendo en Docker (ver su README).

```bash
npm install
npm run dev
```

Abre <http://localhost:5173>. En desarrollo, Vite reenvía `/api` al backend (`vite.config.js` + `.env.development`), así que no hay problemas de CORS.

## Correrlo con Docker

```bash
cp .env.example .env       # en Windows: copy .env.example .env
docker compose up -d --build
```

El contenedor se llama `bic-front` y se une a la red `bic-red` que crea el backend. El Nginx del backend lo publica en `APP_DOMINIO` (en local: <http://app.localhost>).

`VITE_API_URL` se mete en el build: si cambias la URL de la API, vuelve a correr `docker compose up -d --build`.

| Variable | Ejemplo |
|---|---|
| `VITE_API_URL` | `http://api.localhost/api` (local) · `https://api.midominio.com/api` (servidor) |

## Estructura

```
src/
├── main.jsx                 Tema, router, sesión y avisos
├── App.jsx                  Rutas y permisos por rol
├── api.js                   fetch con token y manejo de errores
├── tema.js                  Colores y estilos de MUI
├── context/                 AuthContext (sesión) y AvisoContext (mensajes)
├── components/              Layout (barra y menú), tablas y diálogos
├── pages/                   Login, GenerarEtiqueta, Reimpresiones, Pedidos, Empleados, Etiquetas
└── utils/                   imprimir/descargar archivos y formato de fechas
```

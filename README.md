# Sistema BIC — Control de etiquetas

Sistema web de la **Empresa BIC** para generar, guardar e imprimir etiquetas de producción por caja.

🌐 **En línea:** <https://mamalon-fe.jorgeup.fun> · API: <https://mamalon-be.jorgeup.fun/api/health>

## ¿Qué hace?

| Usuario | Pantallas | Qué puede hacer |
|---|---|---|
| **Operador** | Generar etiqueta, Reimpresiones | Elige cliente y pedido; la caja y las piezas se calculan solas. Ve la vista previa en PDF, guarda e imprime con un botón, reimprime, edita o elimina sus etiquetas y descarga el reporte de su turno |
| **Administrador** | Pedidos, Empleados, Etiquetas | Importa pedidos desde Excel o CSV y ve su avance y estatus, da de alta empleados y consulta, imprime o exporta a Excel todas las etiquetas |

## Estructura del repositorio

| Carpeta | Qué es | Tecnologías |
|---|---|---|
| [`backend/`](backend) | API REST | Node.js, Express, MongoDB Atlas (mongoose), JWT + bcrypt, pdf-lib, SheetJS |
| [`frontend/`](frontend) | Interfaz web | React, Vite, Material UI, MUI X DataGrid |

## Arquitectura

```
Navegador
   │  https://mamalon-fe.jorgeup.fun      https://mamalon-be.jorgeup.fun
   ▼
Cloudflare (DNS + HTTPS)
   │
   ▼
EC2 de AWS (Ubuntu) ── Docker Compose
   ├── bic-nginx  ── reparte por subdominio
   │     ├── mamalon-fe ──► bic-front  (React servido con Nginx)
   │     └── mamalon-be ──► bic-api    (Express)
   │
   └── bic-api ──────────────► MongoDB Atlas (fuera de la EC2)
```

- **Inicio de sesión:** número de empleado y contraseña. La contraseña se guarda cifrada con bcrypt y el backend entrega un token **JWT**.
- **CORS:** la API solo acepta peticiones del subdominio del front.
- **Base de datos:** MongoDB Atlas, un servicio externo a la máquina virtual.

## Tutoriales

| Guía | Para qué |
|---|---|
| [`backend/README.md`](backend/README.md) | Correr la API en tu computadora y entender cómo funciona |
| [`frontend/README.md`](frontend/README.md) | Correr el frontend en tu computadora |
| [`backend/API.md`](backend/API.md) | Todos los endpoints de la API |
| [`backend/DEPLOY.md`](backend/DEPLOY.md) | Subirlo paso a paso a AWS con Docker, Nginx, Cloudflare y MongoDB Atlas |

## Inicio rápido con Docker

Necesitas **Docker Desktop**, **git** y una base de datos en **MongoDB Atlas**.

```bash
git clone https://github.com/diegolopezbr/proyectoFinal.git
cd proyectoFinal

# 1. Backend: API + Nginx
cd backend
cp .env.example .env        # en Windows: copy .env.example .env
# Abre .env y llena MONGO_URI, JWT_SECRET, ADMIN_NUMERO y ADMIN_PASSWORD
docker compose up -d --build

# 2. Frontend
cd ../frontend
cp .env.example .env
docker compose up -d --build
```

Abre <http://app.localhost> y entra con el `ADMIN_NUMERO` y `ADMIN_PASSWORD` que pusiste en el `.env`. Desde la pantalla **Pedidos** puedes importar el archivo de ejemplo [`backend/ejemplos/pedidos_clientes.csv`](backend/ejemplos/pedidos_clientes.csv).

## Inicio rápido sin Docker (desarrollo)

Necesitas **Node.js 20 o más nuevo**.

```bash
# Terminal 1: API en http://localhost:3000
cd backend
npm install
cp .env.example .env        # llena MONGO_URI y JWT_SECRET; pon CORS_ORIGINS=http://localhost:5173
npm run dev

# Terminal 2: front en http://localhost:5173
cd frontend
npm install
echo VITE_API_URL=http://localhost:3000/api > .env.development.local
npm run dev
```

## Equipo

Proyecto final de la materia de Desarrollo Web — Universidad Panamericana.

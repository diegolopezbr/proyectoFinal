# Sistema BIC — Control de etiquetas

Sistema web de la **Empresa BIC** para generar, guardar e imprimir etiquetas de producción por caja.

- **Operador:** genera etiquetas (vista previa en PDF y un botón para guardar e imprimir), las reimprime, edita o elimina, y descarga el reporte de su turno.
- **Administrador:** importa pedidos desde Excel o CSV y les da seguimiento, administra empleados y consulta o exporta todas las etiquetas.

| Carpeta | Qué es | Tecnologías |
|---|---|---|
| [`backend/`](backend) | API REST | Node.js, Express, MongoDB Atlas (mongoose), JWT, pdf-lib, SheetJS |
| [`frontend/`](frontend) | Interfaz web | React, Vite, Material UI, MUI X DataGrid |

Las dos aplicaciones corren en contenedores Docker. Nginx reparte el tráfico por subdominio y Cloudflare apunta los subdominios a la máquina virtual de AWS.

```
Navegador ──► Cloudflare ──► EC2 (Docker)
                              ├── Nginx ── api.midominio.com ──► backend  ──► MongoDB Atlas
                              │         └─ app.midominio.com ──► frontend
```

## Documentación

- [`backend/README.md`](backend/README.md): cómo correr la API y cómo funciona
- [`backend/API.md`](backend/API.md): todos los endpoints
- [`backend/DEPLOY.md`](backend/DEPLOY.md): deploy en AWS con Docker, Nginx, Cloudflare y MongoDB Atlas
- [`frontend/README.md`](frontend/README.md): cómo correr el frontend

## Correrlo en tu computadora (resumen)

```bash
git clone https://github.com/diegolopezbr/proyectoFinal.git
cd proyectoFinal

cd backend
cp .env.example .env        # llenar MONGO_URI, JWT_SECRET, ADMIN_PASSWORD...
docker compose up -d --build

cd ../frontend
cp .env.example .env
docker compose up -d --build
```

Front: <http://app.localhost> · API: <http://api.localhost/api/health>

# Sistema BIC — Backend (API de control de etiquetas)

API REST del sistema **"Empresa BIC control de etiquetas"**. El operador genera, guarda e imprime etiquetas de producción por caja, y el administrador gestiona pedidos, empleados y el registro de etiquetas.

- **Stack:** Node.js 22, Express 5, MongoDB Atlas (mongoose), JWT + bcrypt, pdf-lib (etiquetas PDF), SheetJS (Excel/CSV)
- **Deploy:** Docker Compose en una EC2 de AWS, Nginx como proxy inverso y Cloudflare para los subdominios

📄 Documentación extra:
- [`API.md`](API.md): todos los endpoints, con ejemplos para el frontend
- [`DEPLOY.md`](DEPLOY.md): tutorial paso a paso para subirlo a AWS con Docker, Cloudflare y MongoDB Atlas

---

## 1. Correrlo en tu computadora

Necesitas **Node.js 20 o más nuevo** y una base de datos en **MongoDB Atlas** (en [`DEPLOY.md`](DEPLOY.md#3-mongodb-atlas) se explica cómo crearla gratis).

```bash
git clone https://github.com/diegolopezbr/proyectoFinal.git
cd proyectoFinal/backend
npm install
cp .env.example .env      # en Windows: copy .env.example .env
```

Abre `.env` y llena por lo menos `MONGO_URI`, `JWT_SECRET`, `ADMIN_NUMERO` y `ADMIN_PASSWORD`. Luego:

```bash
npm run dev
```

Debes ver:

```
Conectado a MongoDB (bic)
Administrador inicial creado: empleado 1
API del Sistema BIC escuchando en el puerto 3000
```

Prueba en el navegador: <http://localhost:3000/api/health>

### Primer inicio de sesión

La primera vez que arranca con la base vacía, se crea un administrador con `ADMIN_NUMERO` y `ADMIN_PASSWORD` del `.env`. Con él inicias sesión y das de alta a los demás empleados.

```bash
curl -X POST http://localhost:3000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"numero": 1, "password": "CambiaEsta123"}'
```

### Cargar pedidos de prueba

En `ejemplos/pedidos_clientes.csv` hay 15 pedidos de ejemplo. Con el token del login:

```bash
curl -X POST http://localhost:3000/api/pedidos/importar \
  -H "Authorization: Bearer <token>" \
  -F "archivo=@ejemplos/pedidos_clientes.csv"
```

---

## 2. Correrlo con Docker (local)

```bash
docker compose up -d --build
docker compose logs -f api
```

Nginx queda en el puerto 80 y reparte por subdominio. En local puedes probar mandando el encabezado `Host`:

```bash
curl -H "Host: api.midominio.com" http://localhost/api/health
```

(usa el valor que pusiste en `API_DOMINIO`). Para el deploy real sigue [`DEPLOY.md`](DEPLOY.md).

---

## 3. Estructura

```
├── server.js              Arranque: lee .env, conecta a MongoDB, crea el admin inicial y levanta Express
├── app.js                 Configuración de Express: CORS, JSON, rutas y manejo de errores
├── config/db.js           Conexión a MongoDB
├── models/                Esquemas de mongoose
│   ├── Empleado.js        número, nombre, apellido, turno, rol, contraseña cifrada
│   ├── Cliente.js         se crean solos al importar pedidos
│   ├── Producto.js        colores (Azul, Rojo, Negro); también vienen del archivo
│   ├── Pedido.js          cantidad, piezas por caja, total de cajas, avance, estatus
│   ├── Etiqueta.js        pedido, caja, piezas, quién la generó y cuándo
│   ├── Bitacora.js        quién creó, editó, reimprimió o eliminó cada etiqueta
│   └── Contador.js        id consecutivo de etiquetas
├── controllers/           Lógica de cada pantalla
├── routes/                Endpoints y permisos por rol
├── middleware/            auth.js (JWT y roles), errores.js, subirArchivo.js (multer)
├── utils/                 cajas, turnos, PDF, Excel, importación
├── ejemplos/              CSV de ejemplo para importar
├── Dockerfile
├── docker-compose.yml     api + nginx
└── nginx/templates/       configuración de Nginx por subdominio
```

---

## 4. Cómo funciona (lo importante)

**Inicio de sesión (RF-01, RNF-02, RNF-05).** El empleado manda número y contraseña. La contraseña está guardada cifrada con **bcrypt** y se compara con `bcrypt.compare`. Si es correcta, el servidor firma un **JWT** con el id y el rol del empleado, que dura 8 horas. El front manda ese token en cada petición (`Authorization: Bearer <token>`). El middleware `verificarToken` lo valida y `permitirRoles` revisa que el rol tenga acceso a esa ruta.

**Cajas y piezas automáticas (RF-05, RF-22).** Al importar un pedido se calcula cuántas cajas necesita: `Math.ceil(cantidad / piezas_por_caja)`. Por ejemplo, 160 piezas a 50 por caja son 4 cajas: tres de 50 y la última de 10. Al generar una etiqueta se toma la primera caja libre del pedido. Cuando ya están todas, la API responde **409** y no deja generar más.

**Sin cajas repetidas.** Un índice único `{ pedido, caja }` en MongoDB impide que dos etiquetas tengan la misma caja, aunque dos operadores generen al mismo tiempo. Si chocan, la API reintenta con la siguiente caja.

**Estatus del pedido (RF-15).** Después de cada etiqueta creada, movida o borrada se recalcula: `no iniciado` (0 cajas), `progreso` o `terminado` (todas las cajas).

**Etiqueta en PDF (RF-06, RNF-03).** Se genera en el servidor con pdf-lib, en tamaño 6 × 4 pulgadas. Si el nombre del cliente es muy largo, la letra se achica para que no se corte.

**Turno.** Matutino 6:00–14:00, Vespertino 14:00–22:00, Nocturno 22:00–6:00 (hora de `TZ`). Con eso se arma el reporte del turno y se decide qué etiquetas puede eliminar el operador: solo las suyas, del turno actual.

**Bitácora (RF-21).** Cada acción sobre una etiqueta (creada, editada, reimpresa, eliminada) guarda quién y cuándo.

---

## 5. Variables de entorno

| Variable | Para qué |
|---|---|
| `PORT` | Puerto de la API (3000) |
| `MONGO_URI` | Cadena de conexión de MongoDB Atlas |
| `JWT_SECRET` | Llave para firmar los tokens. Larga y aleatoria |
| `JWT_EXPIRA` | Duración del token (`8h`) |
| `CORS_ORIGINS` | Dominios del front que pueden llamar a la API, separados por coma |
| `PIEZAS_POR_CAJA` | Piezas por caja si el archivo no lo indica (50) |
| `TZ` | Zona horaria (`America/Mexico_City`) |
| `ADMIN_NUMERO`, `ADMIN_PASSWORD`, `ADMIN_NOMBRE`, `ADMIN_APELLIDO` | Primer administrador |
| `API_DOMINIO`, `APP_DOMINIO` | Subdominios para Nginx (solo deploy) |

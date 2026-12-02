# Deploy en AWS con Docker, Nginx, Cloudflare y MongoDB Atlas

Esta guía empieza desde cero: sin cuenta de AWS, sin dominio y sin base de datos.

## 0. Cómo queda armado

```
Navegador
   │  https://app.midominio.com      https://api.midominio.com
   ▼
Cloudflare (DNS + HTTPS + proxy)  ── apunta los dos subdominios a la IP de la EC2
   │  http, puerto 80
   ▼
EC2 de AWS ─ Docker Compose
   ├── bic-nginx  (puerto 80)  reparte por subdominio
   │     ├── api.midominio.com  →  bic-api   (este repo, Express :3000)
   │     └── app.midominio.com  →  bic-front (carpeta frontend/)
   │
   └── bic-api ──────────────►  MongoDB Atlas (fuera de la EC2)
```

Qué cubre de la rúbrica:

| Requisito | Dónde |
|---|---|
| Front y back en contenedores en una EC2 | Pasos 4–6 y 9 |
| Un subdominio para el front y otro para el back | Paso 7 + `nginx/templates/default.conf.template` |
| Cloudflare redirige los subdominios a la IP | Paso 7 |
| Login con tokens JWT | `middleware/auth.js`, `controllers/auth.controller.js` |
| Base de datos externa a la EC2 | Paso 3 (MongoDB Atlas) |
| **Extra:** CORS + Nginx + Cloudflare | `CORS_ORIGINS` en `.env` + Nginx + Cloudflare (pasos 5–7) |

---

## 1. Dominio y Cloudflare

1. Consigue un dominio. Puede ser uno barato (`.xyz`, `.site`, `.online`...) en Namecheap, Porkbun o en el mismo Cloudflare Registrar. Pregunta también en tu equipo: si alguien ya tiene uno, sirve.
2. Crea una cuenta gratis en <https://dash.cloudflare.com> → **Add a domain** → escribe tu dominio → plan **Free**.
3. Cloudflare te da **dos nameservers**. Ve al sitio donde compraste el dominio y reemplaza sus nameservers por esos dos. Puede tardar desde minutos hasta unas horas; Cloudflare te avisa cuando el dominio queda **Active**.

## 2. Máquina virtual EC2

1. Crea cuenta en <https://aws.amazon.com> (si tu escuela tiene AWS Academy / Learner Lab, usa esa).
2. En la consola: **EC2 → Launch instance**
   - **Name:** `bic-servidor`
   - **AMI:** Ubuntu Server 24.04 LTS
   - **Instance type:** `t2.micro` o `t3.micro` (capa gratuita)
   - **Key pair:** crea una nueva (`bic-llave`, tipo `.pem`) y **guárdala bien**: es la única forma de entrar.
   - **Network settings → Edit → Security group** con estas reglas de entrada:
     - SSH, puerto 22, origen **My IP**
     - HTTP, puerto 80, origen `0.0.0.0/0`
   - **Storage:** 20 GB
3. **Launch instance**.
4. (Recomendado) **EC2 → Elastic IPs → Allocate** y luego **Associate** a tu instancia. Así la IP no cambia si reinicias la máquina. Revisa en tu cuenta si te genera algún cargo.
5. Anota la **IP pública** de la instancia.

Entrar por SSH (desde la carpeta donde está la llave):

```bash
chmod 400 bic-llave.pem          # en Windows no hace falta
ssh -i bic-llave.pem ubuntu@<IP-de-la-EC2>
```

## 3. MongoDB Atlas

1. Crea cuenta en <https://www.mongodb.com/cloud/atlas> → **Create** → cluster **Free**, proveedor AWS, región cercana (ej. `us-east-1`).
2. **Database Access → Add New Database User**: usuario `bic` y una contraseña **sin símbolos raros** (así no hay que codificarla en la URL).
3. **Network Access → Add IP Address** → agrega la **IP de tu EC2**. Para trabajar desde tu casa, agrega también tu IP; si te complica, `0.0.0.0/0` sirve para la clase (cualquiera con usuario y contraseña podría intentar conectarse).
4. **Connect → Drivers** → copia la cadena. Queda así; agrégale `/bic` antes del `?` para que la base se llame `bic`:

```
mongodb+srv://bic:TU_PASSWORD@cluster0.abcde.mongodb.net/bic?retryWrites=true&w=majority
```

## 4. Instalar Docker en la EC2

Ya dentro por SSH:

```bash
sudo apt update && sudo apt upgrade -y
curl -fsSL https://get.docker.com | sudo sh
sudo usermod -aG docker ubuntu
exit
```

Vuelve a entrar por SSH (para que aplique el grupo) y revisa:

```bash
docker --version
docker compose version
```

**Memoria extra (recomendado en t2.micro / t3.micro, que tienen 1 GB):** evita que `npm install` se quede sin memoria al construir.

```bash
sudo fallocate -l 2G /swapfile && sudo chmod 600 /swapfile
sudo mkswap /swapfile && sudo swapon /swapfile
echo '/swapfile none swap sw 0 0' | sudo tee -a /etc/fstab
```

## 5. Subir el código y crear el `.env`

```bash
git clone https://github.com/diegolopezbr/proyectoFinal.git
cd proyectoFinal/backend
cp .env.example .env
nano .env
```

Llena el `.env` (en nano: `Ctrl+O` guarda, `Ctrl+X` sale):

```env
MONGO_URI=mongodb+srv://bic:TU_PASSWORD@cluster0.abcde.mongodb.net/bic?retryWrites=true&w=majority
JWT_SECRET=<pega aquí una cadena larga aleatoria>
CORS_ORIGINS=https://app.midominio.com
ADMIN_NUMERO=1
ADMIN_PASSWORD=<contraseña del primer admin>
API_DOMINIO=api.midominio.com
APP_DOMINIO=app.midominio.com
```

Para generar `JWT_SECRET`:

```bash
docker run --rm node:22-alpine node -e "console.log(require('crypto').randomBytes(48).toString('hex'))"
```

## 6. Levantar los contenedores

```bash
docker compose up -d --build
docker compose ps
docker compose logs -f api      # Ctrl+C para salir
```

En los logs debe aparecer `Conectado a MongoDB` y `API del Sistema BIC escuchando en el puerto 3000`. Prueba desde la misma EC2:

```bash
curl -H "Host: api.midominio.com" http://localhost/api/health
# {"estado":"ok","baseDeDatos":"conectada"}
```

Los contenedores tienen `restart: unless-stopped`: si la EC2 se reinicia, vuelven a arrancar solos.

## 7. Subdominios en Cloudflare

En Cloudflare → tu dominio → **DNS → Records → Add record**, dos veces:

| Type | Name | IPv4 address | Proxy status |
|---|---|---|---|
| A | `api` | IP de la EC2 | Proxied (nube naranja) |
| A | `app` | IP de la EC2 | Proxied (nube naranja) |

Luego **SSL/TLS → Overview** → modo **Flexible**: el navegador va con HTTPS hasta Cloudflare, y Cloudflare llega a la EC2 por HTTP en el puerto 80. No necesitas certificados en el servidor.

Prueba desde tu computadora:

```
https://api.midominio.com/api/health
```

> Con la nube naranja, la IP real de la EC2 queda oculta: quien consulte el subdominio ve IPs de Cloudflare.

## 8. Probar el sistema

```bash
# Login
curl -X POST https://api.midominio.com/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"numero": 1, "password": "<ADMIN_PASSWORD>"}'

# Importar los pedidos de ejemplo
curl -X POST https://api.midominio.com/api/pedidos/importar \
  -H "Authorization: Bearer <token>" \
  -F "archivo=@ejemplos/pedidos_clientes.csv"
```

## 9. Levantar el frontend

El frontend está en la carpeta `frontend/` del mismo repo. Nginx del backend ya manda `app.midominio.com` al contenedor **`bic-front`** en la red **`bic-red`**.

**Después** de levantar el backend (que crea la red `bic-red`):

```bash
cd ~/proyectoFinal/frontend
cp .env.example .env
nano .env
```

En el `.env` del front pon la URL de tu API:

```env
VITE_API_URL=https://api.midominio.com/api
```

Y levántalo:

```bash
docker compose up -d --build
```

Y listo: `https://app.midominio.com` muestra el front.

## 10. Actualizar después de cambios

```bash
cd ~/proyectoFinal
git pull
cd backend && docker compose up -d --build
cd ../frontend && docker compose up -d --build
```

## Problemas comunes

| Síntoma | Causa probable |
|---|---|
| `No se pudo conectar a MongoDB` en los logs | La IP de la EC2 no está en Network Access de Atlas, o el usuario/contraseña de `MONGO_URI` está mal |
| El navegador marca error de **CORS** | `CORS_ORIGINS` no tiene exactamente el dominio del front (con `https://` y sin `/` al final). Después de cambiar el `.env`: `docker compose up -d` |
| Cloudflare muestra error **521** | La EC2 no responde en el puerto 80: revisa el Security Group y `docker compose ps` |
| Error **502** en `app.` | El contenedor `bic-front` no está corriendo o no está en la red `bic-red` |
| Error **404** de Nginx | El subdominio no coincide con `API_DOMINIO`/`APP_DOMINIO` del `.env` |
| `Killed` durante `npm install` | Falta memoria: agrega el swap del paso 4 |
| No puedes iniciar sesión la primera vez | La base ya tenía empleados, así que no se creó el admin del `.env`. Borra la colección `empleados` en Atlas y reinicia: `docker compose restart api` |

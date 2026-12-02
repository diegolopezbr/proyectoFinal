import dotenv from 'dotenv';
import mongoose from 'mongoose';
import { crearApp } from './app.js';
import { conectarDB } from './config/db.js';
import { crearAdminInicial } from './utils/crearAdmin.js';

dotenv.config({ quiet: true });

const port = process.env.PORT || 3000;

const faltantes = ['MONGO_URI', 'JWT_SECRET'].filter((v) => !process.env[v]);
if (faltantes.length) {
  console.error(`Faltan variables de entorno: ${faltantes.join(', ')}. Copia .env.example a .env y llénalo.`);
  process.exit(1);
}

try {
  await conectarDB();
  await crearAdminInicial();
} catch (error) {
  console.error('No se pudo conectar a MongoDB:', error.message);
  process.exit(1);
}

const app = crearApp();
const server = app.listen(port, () => {
  console.log(`API del Sistema BIC escuchando en el puerto ${port}`);
});

const cerrar = async () => {
  server.close();
  await mongoose.disconnect();
  process.exit(0);
};
process.on('SIGTERM', cerrar);
process.on('SIGINT', cerrar);

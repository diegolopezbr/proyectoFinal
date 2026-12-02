import express from 'express';
import cors from 'cors';
import mongoose from 'mongoose';

import authRoutes from './routes/auth.routes.js';
import empleadosRoutes from './routes/empleados.routes.js';
import catalogosRoutes from './routes/catalogos.routes.js';
import pedidosRoutes from './routes/pedidos.routes.js';
import etiquetasRoutes from './routes/etiquetas.routes.js';
import reportesRoutes from './routes/reportes.routes.js';
import { rutaNoEncontrada, manejarErrores } from './middleware/errores.js';

export const crearApp = () => {
  const app = express();

  app.disable('x-powered-by');
  app.set('trust proxy', true);

  const origenes = (process.env.CORS_ORIGINS ?? '')
    .split(',')
    .map((o) => o.trim())
    .filter(Boolean);

  app.use(
    cors({
      origin: origenes.length ? origenes : true,
      exposedHeaders: ['Content-Disposition'],
    })
  );
  app.use(express.json());
  app.use(express.urlencoded({ extended: true }));

  app.get('/api/health', (req, res) => {
    res.json({ estado: 'ok', baseDeDatos: mongoose.connection.readyState === 1 ? 'conectada' : 'desconectada' });
  });

  app.use('/api/auth', authRoutes);
  app.use('/api/empleados', empleadosRoutes);
  app.use('/api', catalogosRoutes);
  app.use('/api/pedidos', pedidosRoutes);
  app.use('/api/etiquetas', etiquetasRoutes);
  app.use('/api/reportes', reportesRoutes);

  app.use(rutaNoEncontrada);
  app.use(manejarErrores);

  return app;
};

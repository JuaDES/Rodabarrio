import cors from 'cors';
import express from 'express';
import { manejarErrores } from './http/errores.js';
import { rutas } from './routes/rutas.js';
import type { Contexto } from './services/contexto.js';

export function crearApp(ctx: Contexto, frontendUrls: string[]) {
  const app = express();
  app.disable('x-powered-by');
  // CORS: solo el frontend configurado puede usar la API desde el navegador.
  app.use(cors({ origin: frontendUrls, methods: ['GET', 'POST', 'PUT', 'PATCH'], allowedHeaders: ['Content-Type', 'Authorization'] }));
  app.use(express.json({ limit: '20kb' }));
  app.use('/api', rutas(ctx));
  app.use((_req, res) => res.status(404).json({ error: { codigo: 'RUTA_INEXISTENTE', mensaje: 'La ruta no existe.' } }));
  app.use(manejarErrores);
  return app;
}

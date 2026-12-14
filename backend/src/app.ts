import cors from 'cors';
import express from 'express';
import { cabecerasDeSeguridad } from './http/cabeceras.js';
import { manejarErrores } from './http/errores.js';
import { rutas } from './routes/rutas.js';
import type { Contexto } from './services/contexto.js';

/**
 * proxiesDeConfianza: cuántos proxies hay entre internet y la API (en Render, 3: Cloudflare, un balanceador
 * y un proxy interno; comprobado en H19). Con eso Express
 * toma la dirección real de quien pide desde X-Forwarded-For sin creerle a lo que mande el cliente (RN36).
 */
export function crearApp(ctx: Contexto, frontendUrls: string[], proxiesDeConfianza = 0) {
  const app = express();
  app.disable('x-powered-by');
  app.set('trust proxy', proxiesDeConfianza);
  app.use(cabecerasDeSeguridad);
  // CORS: solo el frontend configurado puede usar la API desde el navegador.
  app.use(cors({ origin: frontendUrls, methods: ['GET', 'POST', 'PUT', 'PATCH'], allowedHeaders: ['Content-Type', 'Authorization'] }));
  app.use(express.json({ limit: '20kb' }));
  app.use('/api', rutas(ctx));
  app.use((_req, res) => res.status(404).json({ error: { codigo: 'RUTA_INEXISTENTE', mensaje: 'La ruta no existe.' } }));
  app.use(manejarErrores);
  return app;
}

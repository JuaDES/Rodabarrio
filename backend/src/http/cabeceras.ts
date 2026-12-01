import type { NextFunction, Request, Response } from 'express';

// H05: cabeceras de seguridad en todas las respuestas de la API (también en los errores).
// La API solo devuelve JSON, así que se puede ser estricto: no carga nada ni se muestra en marcos.
const CABECERAS: Record<string, string> = {
  'X-Content-Type-Options': 'nosniff', // el navegador no "adivina" el tipo de contenido
  'X-Frame-Options': 'DENY', // ninguna página puede mostrar la API dentro de un marco
  'Referrer-Policy': 'no-referrer', // no se informa desde dónde se llegó
  'Content-Security-Policy': "default-src 'none'; frame-ancestors 'none'", // una respuesta de la API no ejecuta nada
  'Cache-Control': 'no-store', // los datos personales no quedan guardados en la caché del navegador
};

export function cabecerasDeSeguridad(_req: Request, res: Response, next: NextFunction) {
  res.set(CABECERAS);
  next();
}

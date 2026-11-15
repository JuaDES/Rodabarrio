import type { NextFunction, Request, Response } from 'express';
import { ErrorNegocio } from '../domain/errores.js';

/** Manejador central: errores de negocio con su código; el resto, 500 sin detalles internos. */
export function manejarErrores(err: unknown, _req: Request, res: Response, _next: NextFunction) {
  if (err instanceof ErrorNegocio) {
    return res.status(err.status).json({ error: { codigo: err.codigo, mensaje: err.message, detalle: err.detalle } });
  }
  const tipo = (err as { type?: string }).type;
  if (tipo === 'entity.parse.failed') {
    return res.status(400).json({ error: { codigo: 'JSON_INVALIDO', mensaje: 'El cuerpo del pedido no es un JSON válido.' } });
  }
  if (tipo === 'entity.too.large') {
    return res.status(413).json({ error: { codigo: 'PEDIDO_MUY_GRANDE', mensaje: 'El pedido es demasiado grande.' } });
  }
  console.error('[error]', err);
  return res.status(500).json({ error: { codigo: 'ERROR_INTERNO', mensaje: 'Ocurrió un error inesperado. Probá de nuevo en unos minutos.' } });
}

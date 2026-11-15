import type { NextFunction, Request, Response } from 'express';
import { ErrorNegocio } from '../domain/errores.js';
import type { Rol } from '../domain/tipos.js';
import { leerToken } from '../services/auth.service.js';
import type { Contexto } from '../services/contexto.js';

export interface PedidoConSesion extends Request {
  sesion?: { id: number; rol: Rol };
}

/** RN04: exige una sesión válida (Authorization: Bearer <token>). */
export function requiereSesion(ctx: Contexto) {
  return (req: PedidoConSesion, _res: Response, next: NextFunction) => {
    const encabezado = req.get('authorization') ?? '';
    const [tipo, token] = encabezado.split(' ');
    const datos = tipo === 'Bearer' && token ? leerToken(ctx, token) : undefined;
    if (!datos) return next(new ErrorNegocio(401, 'SIN_SESION', 'Tenés que entrar para hacer esto.'));
    req.sesion = datos;
    next();
  };
}

/** RN04: exige un rol. Se usa después de requiereSesion. */
export function requiereRol(rol: Rol) {
  return (req: PedidoConSesion, _res: Response, next: NextFunction) => {
    if (req.sesion?.rol !== rol) {
      return next(new ErrorNegocio(403, 'SIN_PERMISO', rol === 'operador' ? 'Solo un operador puede hacer esto.' : 'Solo un vecino puede hacer esto.'));
    }
    next();
  };
}

/** Express 4 no atrapa los errores de funciones async: este envoltorio los pasa al manejador. */
export function h(fn: (req: PedidoConSesion, res: Response) => Promise<unknown>) {
  return (req: PedidoConSesion, res: Response, next: NextFunction) => {
    fn(req, res).catch(next);
  };
}

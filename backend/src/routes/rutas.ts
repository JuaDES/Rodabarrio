import { Router } from 'express';
import { h, requiereRol, requiereSesion } from '../http/auth.js';
import { idDeRuta } from '../domain/validaciones.js';
import * as auth from '../services/auth.service.js';
import * as estaciones from '../services/estaciones.service.js';
import * as operador from '../services/operador.service.js';
import * as reservas from '../services/reservas.service.js';
import * as viajes from '../services/viajes.service.js';
import * as yo from '../services/yo.service.js';
import type { Contexto } from '../services/contexto.js';

// Capa HTTP: lee el pedido, llama al servicio y responde. Las reglas están en services/.
const cuerpo = (body: unknown): Record<string, unknown> => (typeof body === 'object' && body !== null && !Array.isArray(body) ? (body as Record<string, unknown>) : {});

export function rutas(ctx: Contexto): Router {
  const r = Router();
  const sesion = requiereSesion(ctx);
  const vecino = [sesion, requiereRol('vecino')];
  const op = [sesion, requiereRol('operador')];

  r.get('/salud', (_req, res) => res.json({ ok: true }));

  // Público (RN04)
  r.post('/auth/registro', h(async (req, res) => res.status(201).json(await auth.registrar(ctx, cuerpo(req.body), req.ip ?? ''))));
  r.post('/auth/entrada', h(async (req, res) => res.json(await auth.entrar(ctx, cuerpo(req.body)))));
  r.post('/auth/salida', sesion, h(async (req, res) => { await auth.salir(ctx, req.sesion!.id); res.status(204).end(); })); // RN37
  r.get('/estaciones', h(async (_req, res) => res.json(await estaciones.listarEstaciones(ctx))));
  r.get('/estaciones/:id', h(async (req, res) => res.json(await estaciones.detalleEstacion(ctx, idDeRuta(req.params.id)))));
  r.get('/tarifas', h(async (_req, res) => res.json(await estaciones.listarTarifas(ctx))));

  // Vecino
  r.get('/yo', ...vecino, h(async (req, res) => res.json(await yo.miActividad(ctx, req.sesion!.id))));
  r.get('/yo/historial', ...vecino, h(async (req, res) => res.json(await yo.miHistorial(ctx, req.sesion!.id))));
  r.post('/reservas', ...vecino, h(async (req, res) => res.status(201).json(await reservas.reservar(ctx, req.sesion!.id, cuerpo(req.body)))));
  r.post('/reservas/:id/cancelar', ...vecino, h(async (req, res) => res.json(await reservas.cancelar(ctx, req.sesion!.id, idDeRuta(req.params.id)))));
  r.post('/viajes', ...vecino, h(async (req, res) => res.status(201).json(await viajes.retirar(ctx, req.sesion!.id, cuerpo(req.body)))));
  r.post('/viajes/:id/devolver', ...vecino, h(async (req, res) => res.json(await viajes.devolver(ctx, req.sesion!.id, idDeRuta(req.params.id), cuerpo(req.body)))));

  // Operador
  r.get('/operador/estado', ...op, h(async (_req, res) => res.json(await operador.estadoDelSistema(ctx))));
  r.post('/operador/estaciones', ...op, h(async (req, res) => res.status(201).json(await operador.crearEstacion(ctx, cuerpo(req.body)))));
  r.patch('/operador/estaciones/:id', ...op, h(async (req, res) => res.json(await operador.cambiarCapacidad(ctx, idDeRuta(req.params.id), cuerpo(req.body)))));
  r.post('/operador/vehiculos', ...op, h(async (req, res) => res.status(201).json(await operador.crearVehiculo(ctx, cuerpo(req.body)))));
  r.post('/operador/vehiculos/:id/mantenimiento', ...op, h(async (req, res) => res.json(await operador.mandarAMantenimiento(ctx, idDeRuta(req.params.id)))));
  r.post('/operador/vehiculos/:id/reactivar', ...op, h(async (req, res) => res.json(await operador.reactivar(ctx, idDeRuta(req.params.id)))));
  r.get('/operador/deudores', ...op, h(async (_req, res) => res.json(await operador.deudores(ctx))));
  r.post('/operador/pagos', ...op, h(async (req, res) => res.status(201).json(await operador.registrarPago(ctx, req.sesion!.id, cuerpo(req.body)))));
  r.put('/operador/tarifas/:tipo', ...op, h(async (req, res) => res.json(await operador.cambiarTarifa(ctx, req.params.tipo, cuerpo(req.body)))));

  return r;
}

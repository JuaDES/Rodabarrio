import { noEncontrado } from '../domain/errores.js';
import { cuentasRepo } from '../repositories/cuentas.repository.js';
import { estacionesRepo } from '../repositories/estaciones.repository.js';
import { vehiculosRepo } from '../repositories/vehiculos.repository.js';
import { vencerReservas, type Contexto } from './contexto.js';

/** HU03 — RN10, RN11, RN18 */
export async function listarEstaciones(ctx: Contexto) {
  await ctx.db.transaccion((tx) => vencerReservas(tx, ctx.reloj.ahora()));
  return estacionesRepo.listar(ctx.db);
}

export async function detalleEstacion(ctx: Contexto, id: number) {
  await ctx.db.transaccion((tx) => vencerReservas(tx, ctx.reloj.ahora()));
  const estacion = await estacionesRepo.porId(ctx.db, id);
  if (!estacion) throw noEncontrado('La estación');
  const vehiculosDisponibles = await vehiculosRepo.disponiblesDeEstacion(ctx.db, id);
  return { ...estacion, vehiculosDisponibles };
}

export async function listarTarifas(ctx: Contexto) {
  return cuentasRepo.tarifas(ctx.db);
}

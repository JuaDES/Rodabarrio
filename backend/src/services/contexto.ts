import type { Db, Consultable } from '../db/db.js';
import type { Reloj } from '../domain/reloj.js';
import { reservasRepo } from '../repositories/reservas.repository.js';
import { vehiculosRepo } from '../repositories/vehiculos.repository.js';

/** Lo que necesita cada servicio: la base y el reloj (inyectados para poder testear). */
export interface Contexto {
  db: Db;
  reloj: Reloj;
  jwtSecret: string;
  bcryptRounds: number;
}

/**
 * RN18 (vencimiento perezoso): antes de cada operación o consulta, las reservas activas
 * cuyo vencimiento ya pasó quedan vencidas y sus vehículos vuelven a estar disponibles.
 */
export async function vencerReservas(q: Consultable, ahora: Date): Promise<void> {
  const vehiculos = await reservasRepo.vencerHasta(q, ahora);
  for (const id of vehiculos) {
    const v = await vehiculosRepo.porId(q, id);
    if (v && v.estado === 'reservado') await vehiculosRepo.cambiarEstado(q, id, 'disponible', v.estacionId);
  }
}

/** Código de PostgreSQL para "violación de clave única". */
export function esViolacionUnica(error: unknown): boolean {
  return typeof error === 'object' && error !== null && (error as { code?: string }).code === '23505';
}

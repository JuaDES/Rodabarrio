import { conflicto, noEncontrado } from '../domain/errores.js';
import { puedeReservar } from '../domain/horario.js';
import {
  DURACION_BLOQUEO_HORAS,
  DURACION_RESERVA_MINUTOS,
  RESERVAS_VENCIDAS_PARA_BLOQUEO,
  VENTANA_VENCIDAS_HORAS,
} from '../domain/tipos.js';
import { Validador } from '../domain/validaciones.js';
import type { Consultable } from '../db/db.js';
import { reservasRepo, type Reserva } from '../repositories/reservas.repository.js';
import { usuariosRepo } from '../repositories/usuarios.repository.js';
import { vehiculosRepo } from '../repositories/vehiculos.repository.js';
import { viajesRepo } from '../repositories/viajes.repository.js';
import { esViolacionUnica, vencerReservas, type Contexto } from './contexto.js';
import { exigirDeudaMenorAlLimite, exigirEdadParaTipo } from './reglasVecino.js';

const HORA = 60 * 60 * 1000;

/** RN19: si tiene 3 vencidas en los últimos 7 días, devuelve hasta cuándo no puede reservar. */
export async function bloqueoDeReservasHasta(q: Consultable, usuarioId: number, ahora: Date): Promise<Date | undefined> {
  const vencidas = await reservasRepo.vencidasDesde(q, usuarioId, new Date(ahora.getTime() - VENTANA_VENCIDAS_HORAS * HORA));
  if (vencidas.length < RESERVAS_VENCIDAS_PARA_BLOQUEO) return undefined;
  const hasta = new Date(vencidas[0].getTime() + DURACION_BLOQUEO_HORAS * HORA);
  return ahora < hasta ? hasta : undefined;
}

/** HU04 — RN02, RN07, RN15, RN16, RN17, RN19, RN23 */
export async function reservar(ctx: Contexto, usuarioId: number, cuerpo: Record<string, unknown>): Promise<Reserva> {
  const v = new Validador(cuerpo);
  const vehiculoId = v.entero('vehiculoId', 1, 2_147_483_647, 'El vehículo');
  v.verificar();

  const ahora = ctx.reloj.ahora();
  if (!puedeReservar(ahora)) throw conflicto('FUERA_DE_HORARIO', 'Las reservas se pueden hacer de 7:00 a 21:20.');

  try {
    return await ctx.db.transaccion(async (tx) => {
      // Orden de bloqueo fijo (usuario y después vehículos) para evitar bloqueos mutuos.
      // vencerReservas modifica vehículos, así que va después de bloquear al usuario.
      const usuario = await usuariosRepo.bloquear(tx, usuarioId);
      if (!usuario) throw noEncontrado('El usuario');
      await vencerReservas(tx, ahora);

      await exigirDeudaMenorAlLimite(tx, usuarioId);
      if (await reservasRepo.activaDeUsuario(tx, usuarioId)) throw conflicto('YA_TIENE_RESERVA', 'Ya tenés una reserva activa.');
      if (await viajesRepo.enCursoDeUsuario(tx, usuarioId)) throw conflicto('YA_TIENE_VIAJE', 'Tenés un viaje en curso: devolvé el vehículo antes de reservar otro.');

      const bloqueo = await bloqueoDeReservasHasta(tx, usuarioId, ahora);
      if (bloqueo) {
        throw conflicto('RESERVAS_BLOQUEADAS', 'Dejaste vencer 3 reservas en los últimos 7 días: no podés reservar por 24 horas. Sí podés retirar sin reserva.', { hasta: bloqueo.toISOString() });
      }

      const vehiculo = await vehiculosRepo.bloquear(tx, vehiculoId);
      if (!vehiculo) throw noEncontrado('El vehículo');
      if (vehiculo.estado !== 'disponible') throw conflicto('VEHICULO_NO_DISPONIBLE', 'Ese vehículo ya no está disponible.');
      exigirEdadParaTipo(usuario, vehiculo.tipo, ahora);

      const reserva = await reservasRepo.crear(tx, {
        usuarioId,
        vehiculoId,
        creadaEn: ahora,
        venceEn: new Date(ahora.getTime() + DURACION_RESERVA_MINUTOS * 60_000),
      });
      await vehiculosRepo.cambiarEstado(tx, vehiculoId, 'reservado', vehiculo.estacionId);
      return reserva;
    });
  } catch (error) {
    // Última red (RN16, RN17): el índice único de la base rechazó un duplicado.
    if (esViolacionUnica(error)) throw conflicto('VEHICULO_NO_DISPONIBLE', 'Ese vehículo ya no está disponible.');
    throw error;
  }
}

/** HU05 — RN20 */
export async function cancelar(ctx: Contexto, usuarioId: number, reservaId: number): Promise<Reserva> {
  const ahora = ctx.reloj.ahora();
  return ctx.db.transaccion(async (tx) => {
    await usuariosRepo.bloquear(tx, usuarioId); // primero el usuario (ver reservar)
    await vencerReservas(tx, ahora);
    const reserva = await reservasRepo.bloquear(tx, reservaId);
    if (!reserva || reserva.usuarioId !== usuarioId) throw noEncontrado('La reserva');
    if (reserva.estado !== 'activa') throw conflicto('RESERVA_NO_ACTIVA', `La reserva ya no está activa (está ${reserva.estado}).`);

    const vehiculo = await vehiculosRepo.bloquear(tx, reserva.vehiculoId);
    await reservasRepo.finalizar(tx, reservaId, 'cancelada', ahora);
    if (vehiculo && vehiculo.estado === 'reservado') await vehiculosRepo.cambiarEstado(tx, vehiculo.id, 'disponible', vehiculo.estacionId);
    return { ...reserva, estado: 'cancelada' };
  });
}

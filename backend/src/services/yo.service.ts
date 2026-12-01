import { EDAD_MINIMA_MONOPATIN, edadEn } from '../domain/edad.js';
import { noEncontrado } from '../domain/errores.js';
import { horaLocal } from '../domain/horario.js';
import { FRACCIONES_SIN_RECARGO, SEGUNDOS_POR_FRACCION, calcularCosto } from '../domain/precio.js';
import { LIMITE_DEUDA } from '../domain/tipos.js';
import { cuentasRepo } from '../repositories/cuentas.repository.js';
import { reservasRepo } from '../repositories/reservas.repository.js';
import { usuariosRepo } from '../repositories/usuarios.repository.js';
import { viajesRepo } from '../repositories/viajes.repository.js';
import { vencerReservas, type Contexto } from './contexto.js';
import { bloqueoDeReservasHasta } from './reservas.service.js';

/** HU08 — RN15, RN19, RN23, RN27, RN28, RN31 */
export async function miActividad(ctx: Contexto, usuarioId: number) {
  const ahora = ctx.reloj.ahora();
  await ctx.db.transaccion((tx) => vencerReservas(tx, ahora));

  const usuario = await usuariosRepo.porId(ctx.db, usuarioId);
  if (!usuario) throw noEncontrado('El usuario');
  const edad = edadEn(usuario.fechaNacimiento, horaLocal(ahora).fecha);
  const deuda = await cuentasRepo.deudaDe(ctx.db, usuarioId);
  const reserva = await reservasRepo.activaDeUsuario(ctx.db, usuarioId);
  const viaje = await viajesRepo.enCursoDeUsuario(ctx.db, usuarioId);
  const bloqueo = await bloqueoDeReservasHasta(ctx.db, usuarioId, ahora);

  let viajeEnCurso = null;
  if (viaje) {
    const segundos = (ahora.getTime() - new Date(viaje.inicio).getTime()) / 1000;
    // Costo si lo devolviera ahora en otra estación (el caso de 2 minutos sin cargo no aplica).
    const costo = calcularCosto(segundos, viaje.precioFraccion, false);
    viajeEnCurso = {
      ...viaje,
      minutos: Math.floor(segundos / 60),
      costoHastaAhora: costo.costo,
      fracciones: costo.fracciones,
      pasoDuracionMaxima: segundos > FRACCIONES_SIN_RECARGO * SEGUNDOS_POR_FRACCION,
    };
  }

  return {
    usuario: { ...usuario, edad, puedeUsarMonopatin: edad >= EDAD_MINIMA_MONOPATIN },
    deuda,
    limiteDeuda: LIMITE_DEUDA,
    superaLimiteDeuda: deuda >= LIMITE_DEUDA,
    reservaActiva: reserva ? { ...reserva, segundosRestantes: Math.max(0, Math.round((new Date(reserva.venceEn).getTime() - ahora.getTime()) / 1000)) } : null,
    viajeEnCurso,
    reservasBloqueadasHasta: bloqueo ? bloqueo.toISOString() : null,
    ahora: ahora.toISOString(),
  };
}

export async function miHistorial(ctx: Contexto, usuarioId: number) {
  // H14: se devuelven los últimos 100 de cada uno y, además, cuántos hay en total, para avisarlo en la pantalla.
  const [viajes, pagos, deuda, totalViajes, totalPagos] = await Promise.all([
    viajesRepo.finalizadosDe(ctx.db, usuarioId),
    cuentasRepo.pagosDe(ctx.db, usuarioId),
    cuentasRepo.deudaDe(ctx.db, usuarioId),
    viajesRepo.contarFinalizadosDe(ctx.db, usuarioId),
    cuentasRepo.contarPagosDe(ctx.db, usuarioId),
  ]);
  return { viajes, pagos, deuda, totalViajes, totalPagos };
}

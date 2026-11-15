import { conflicto, noEncontrado } from '../domain/errores.js';
import { puedeRetirar } from '../domain/horario.js';
import { calcularCosto } from '../domain/precio.js';
import { Validador } from '../domain/validaciones.js';
import { cuentasRepo } from '../repositories/cuentas.repository.js';
import { estacionesRepo } from '../repositories/estaciones.repository.js';
import { reservasRepo } from '../repositories/reservas.repository.js';
import { usuariosRepo } from '../repositories/usuarios.repository.js';
import { vehiculosRepo } from '../repositories/vehiculos.repository.js';
import { viajesRepo, type Viaje } from '../repositories/viajes.repository.js';
import { esViolacionUnica, vencerReservas, type Contexto } from './contexto.js';
import { exigirDeudaMenorAlLimite, exigirEdadParaTipo } from './reglasVecino.js';

/** HU06 — RN02, RN08, RN17, RN21, RN22, RN23, RN30 */
export async function retirar(ctx: Contexto, usuarioId: number, cuerpo: Record<string, unknown>): Promise<Viaje> {
  const v = new Validador(cuerpo);
  const vehiculoId = v.entero('vehiculoId', 1, 2_147_483_647, 'El vehículo');
  v.verificar();

  const ahora = ctx.reloj.ahora();
  if (!puedeRetirar(ahora)) throw conflicto('FUERA_DE_HORARIO', 'Los vehículos se pueden retirar de 7:00 a 21:30.');

  try {
    return await ctx.db.transaccion(async (tx) => {
      // Primero el usuario y después los vehículos (vencerReservas modifica vehículos).
      const usuario = await usuariosRepo.bloquear(tx, usuarioId);
      if (!usuario) throw noEncontrado('El usuario');
      await vencerReservas(tx, ahora);

      await exigirDeudaMenorAlLimite(tx, usuarioId);
      if (await viajesRepo.enCursoDeUsuario(tx, usuarioId)) throw conflicto('YA_TIENE_VIAJE', 'Ya tenés un viaje en curso.');

      const miReserva = await reservasRepo.activaDeUsuario(tx, usuarioId);
      if (miReserva && miReserva.vehiculoId !== vehiculoId) {
        throw conflicto('YA_TIENE_RESERVA', `Tenés reservado el ${miReserva.vehiculoCodigo}: retiralo o cancelá la reserva antes de retirar otro.`);
      }

      const vehiculo = await vehiculosRepo.bloquear(tx, vehiculoId);
      if (!vehiculo) throw noEncontrado('El vehículo');
      const esMiReservado = vehiculo.estado === 'reservado' && miReserva?.vehiculoId === vehiculoId;
      if (vehiculo.estado !== 'disponible' && !esMiReservado) throw conflicto('VEHICULO_NO_DISPONIBLE', 'Ese vehículo no está disponible para retirar.');
      exigirEdadParaTipo(usuario, vehiculo.tipo, ahora);

      if (miReserva) await reservasRepo.finalizar(tx, miReserva.id, 'usada', ahora); // RN21
      const precioFraccion = await cuentasRepo.precioDe(tx, vehiculo.tipo); // RN30: se congela
      const viaje = await viajesRepo.crear(tx, {
        usuarioId,
        vehiculoId,
        reservaId: miReserva?.id ?? null,
        estacionOrigenId: vehiculo.estacionId as number,
        inicio: ahora,
        precioFraccion,
      });
      await vehiculosRepo.cambiarEstado(tx, vehiculoId, 'en_uso', null); // RN22: deja de ocupar anclaje
      return viaje;
    });
  } catch (error) {
    if (esViolacionUnica(error)) throw conflicto('VEHICULO_NO_DISPONIBLE', 'Ese vehículo no está disponible para retirar.');
    throw error;
  }
}

/** HU07 — RN09, RN24, RN25, RN27, RN28, RN29, RN30, RN31 */
export async function devolver(ctx: Contexto, usuarioId: number, viajeId: number, cuerpo: Record<string, unknown>) {
  const v = new Validador(cuerpo);
  const estacionId = v.entero('estacionId', 1, 2_147_483_647, 'La estación');
  const falla = v.booleano('falla');
  v.verificar();

  const ahora = ctx.reloj.ahora(); // RN09: se puede devolver a cualquier hora
  return ctx.db.transaccion(async (tx) => {
    await usuariosRepo.bloquear(tx, usuarioId);
    const viaje = await viajesRepo.bloquear(tx, viajeId);
    if (!viaje || viaje.usuarioId !== usuarioId) throw noEncontrado('El viaje');
    if (viaje.estado !== 'en_curso') throw conflicto('VIAJE_TERMINADO', 'Ese viaje ya terminó.');

    // Se bloquea la estación: dos devoluciones simultáneas no pueden ocupar el mismo último anclaje.
    if (!(await estacionesRepo.bloquear(tx, estacionId))) throw noEncontrado('La estación');
    const estacion = await estacionesRepo.porId(tx, estacionId);
    if (!estacion || estacion.anclajesLibres < 1) {
      const estacionesConLugar = await estacionesRepo.conLugar(tx);
      throw conflicto('ESTACION_LLENA', `${estacion?.nombre ?? 'La estación'} no tiene anclajes libres. Elegí otra estación.`, { estacionesConLugar });
    }

    const segundos = (ahora.getTime() - new Date(viaje.inicio).getTime()) / 1000;
    const detalle = calcularCosto(segundos, viaje.precioFraccion, estacionId === viaje.estacionOrigenId);
    await viajesRepo.finalizar(tx, viajeId, { fin: ahora, estacionDestinoId: estacionId, costo: detalle.costo, fallaInformada: falla });
    await vehiculosRepo.cambiarEstado(tx, viaje.vehiculoId, falla ? 'en_mantenimiento' : 'disponible', estacionId); // RN25

    const deuda = await cuentasRepo.deudaDe(tx, usuarioId); // RN31
    const viajeFinal = await viajesRepo.detalle(tx, viajeId);
    return { viaje: viajeFinal, detalleCosto: detalle, deuda };
  });
}

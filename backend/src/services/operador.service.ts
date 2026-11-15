import { conflicto, noEncontrado } from '../domain/errores.js';
import { LIMITE_DEUDA, TIPOS_VEHICULO, type TipoVehiculo } from '../domain/tipos.js';
import { Validador } from '../domain/validaciones.js';
import { cuentasRepo } from '../repositories/cuentas.repository.js';
import { estacionesRepo } from '../repositories/estaciones.repository.js';
import { reservasRepo } from '../repositories/reservas.repository.js';
import { usuariosRepo } from '../repositories/usuarios.repository.js';
import { vehiculosRepo } from '../repositories/vehiculos.repository.js';
import { esViolacionUnica, vencerReservas, type Contexto } from './contexto.js';

/** HU09 — RN10, RN11 */
export async function estadoDelSistema(ctx: Contexto) {
  await ctx.db.transaccion((tx) => vencerReservas(tx, ctx.reloj.ahora()));
  const [estaciones, vehiculos, tarifas] = await Promise.all([
    estacionesRepo.listar(ctx.db),
    vehiculosRepo.listarTodos(ctx.db),
    cuentasRepo.tarifas(ctx.db),
  ]);
  return { estaciones, vehiculos, tarifas };
}

/** HU10 — RN13 */
export async function crearEstacion(ctx: Contexto, cuerpo: Record<string, unknown>) {
  const v = new Validador(cuerpo);
  const nombre = v.texto('nombre', 1, 60, 'El nombre');
  const direccion = v.texto('direccion', 1, 120, 'La dirección');
  const capacidad = v.entero('capacidad', 1, 50, 'La capacidad');
  v.verificar();
  try {
    const id = await estacionesRepo.crear(ctx.db, { nombre, direccion, capacidad });
    return estacionesRepo.porId(ctx.db, id);
  } catch (error) {
    if (esViolacionUnica(error)) throw conflicto('ESTACION_REPETIDA', 'Ya existe una estación con ese nombre.');
    throw error;
  }
}

/** HU10 — RN12 */
export async function cambiarCapacidad(ctx: Contexto, estacionId: number, cuerpo: Record<string, unknown>) {
  const v = new Validador(cuerpo);
  const capacidad = v.entero('capacidad', 1, 50, 'La capacidad');
  v.verificar();
  return ctx.db.transaccion(async (tx) => {
    if (!(await estacionesRepo.bloquear(tx, estacionId))) throw noEncontrado('La estación');
    const estacion = await estacionesRepo.porId(tx, estacionId);
    if (estacion && capacidad < estacion.ocupados) {
      throw conflicto('CAPACIDAD_INSUFICIENTE', `La estación tiene ${estacion.ocupados} anclajes ocupados: la capacidad no puede ser menor.`, { ocupados: estacion.ocupados });
    }
    await estacionesRepo.cambiarCapacidad(tx, estacionId, capacidad);
    return estacionesRepo.porId(tx, estacionId);
  });
}

/** HU11 — RN14 */
export async function crearVehiculo(ctx: Contexto, cuerpo: Record<string, unknown>) {
  const v = new Validador(cuerpo);
  const tipo = v.opcion('tipo', TIPOS_VEHICULO, 'El tipo');
  const codigo = typeof cuerpo.codigo === 'string' ? cuerpo.codigo.trim().toUpperCase() : '';
  const formato = tipo === 'bicicleta' ? /^B-\d{3}$/ : /^M-\d{3}$/;
  if (!formato.test(codigo)) v.error('codigo', tipo === 'bicicleta' ? 'El código de una bicicleta es B- y tres números (por ejemplo, B-010).' : 'El código de un monopatín es M- y tres números (por ejemplo, M-010).');
  const estacionId = v.entero('estacionId', 1, 2_147_483_647, 'La estación');
  v.verificar();

  try {
    return await ctx.db.transaccion(async (tx) => {
      if (!(await estacionesRepo.bloquear(tx, estacionId))) throw noEncontrado('La estación');
      const estacion = await estacionesRepo.porId(tx, estacionId);
      if (!estacion || estacion.anclajesLibres < 1) throw conflicto('ESTACION_LLENA', 'La estación no tiene anclajes libres.');
      return vehiculosRepo.crear(tx, { codigo, tipo, estacionId });
    });
  } catch (error) {
    if (esViolacionUnica(error)) throw conflicto('CODIGO_REPETIDO', `Ya existe un vehículo con el código ${codigo}.`);
    throw error;
  }
}

/** HU12 — RN33 */
export async function mandarAMantenimiento(ctx: Contexto, vehiculoId: number) {
  const ahora = ctx.reloj.ahora();
  return ctx.db.transaccion(async (tx) => {
    await vencerReservas(tx, ahora);
    const vehiculo = await vehiculosRepo.bloquear(tx, vehiculoId);
    if (!vehiculo) throw noEncontrado('El vehículo');
    if (vehiculo.estado === 'en_uso') throw conflicto('VEHICULO_EN_USO', 'No se puede mandar a mantenimiento un vehículo en uso.');
    if (vehiculo.estado === 'en_mantenimiento') throw conflicto('YA_EN_MANTENIMIENTO', 'El vehículo ya está en mantenimiento.');
    let reservaCancelada = false;
    if (vehiculo.estado === 'reservado') {
      const reserva = await reservasRepo.activaDeVehiculo(tx, vehiculoId);
      if (reserva) {
        await reservasRepo.finalizar(tx, reserva.id, 'cancelada', ahora); // no cuenta como vencida
        reservaCancelada = true;
      }
    }
    await vehiculosRepo.cambiarEstado(tx, vehiculoId, 'en_mantenimiento', vehiculo.estacionId);
    return { ...vehiculo, estado: 'en_mantenimiento' as const, reservaCancelada };
  });
}

/** HU12 — RN34 */
export async function reactivar(ctx: Contexto, vehiculoId: number) {
  return ctx.db.transaccion(async (tx) => {
    const vehiculo = await vehiculosRepo.bloquear(tx, vehiculoId);
    if (!vehiculo) throw noEncontrado('El vehículo');
    if (vehiculo.estado !== 'en_mantenimiento') throw conflicto('NO_EN_MANTENIMIENTO', 'Solo se puede reactivar un vehículo en mantenimiento.');
    await vehiculosRepo.cambiarEstado(tx, vehiculoId, 'disponible', vehiculo.estacionId);
    return { ...vehiculo, estado: 'disponible' as const };
  });
}

/** HU13 — RN31. Cada deudor dice si llegó al límite de RN23, para que la pantalla no repita la regla. */
export async function deudores(ctx: Contexto) {
  const lista = await cuentasRepo.deudores(ctx.db);
  return lista.map((d) => ({ ...d, bloqueado: d.deuda >= LIMITE_DEUDA }));
}

/** HU13 — RN32 */
export async function registrarPago(ctx: Contexto, operadorId: number, cuerpo: Record<string, unknown>) {
  const v = new Validador(cuerpo);
  const usuarioId = v.entero('usuarioId', 1, 2_147_483_647, 'El vecino');
  const monto = v.entero('monto', 1, 100_000_000, 'El monto');
  v.verificar();
  return ctx.db.transaccion(async (tx) => {
    const vecino = await usuariosRepo.bloquear(tx, usuarioId); // dos pagos a la vez no pueden pasar la deuda
    if (!vecino || vecino.rol !== 'vecino') throw noEncontrado('El vecino');
    const deuda = await cuentasRepo.deudaDe(tx, usuarioId);
    if (monto > deuda) throw conflicto('PAGO_MAYOR_A_DEUDA', `El pago no puede superar la deuda ($${deuda}).`, { deuda });
    const pago = await cuentasRepo.crearPago(tx, { usuarioId, operadorId, monto, creadoEn: ctx.reloj.ahora() });
    return { pago, deudaNueva: deuda - monto };
  });
}

/** HU14 — RN26, RN30 */
export async function cambiarTarifa(ctx: Contexto, tipo: string, cuerpo: Record<string, unknown>) {
  if (!TIPOS_VEHICULO.includes(tipo as TipoVehiculo)) throw noEncontrado('El tipo de vehículo');
  const v = new Validador(cuerpo);
  const precio = v.entero('precioFraccion', 1, 100_000, 'El precio por fracción');
  v.verificar();
  return cuentasRepo.cambiarTarifa(ctx.db, tipo as TipoVehiculo, precio, ctx.reloj.ahora());
}

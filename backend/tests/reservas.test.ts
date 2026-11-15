import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { LUNES_10, crearEntorno, type Entorno } from './entorno.js';

let e: Entorno;
beforeEach(async () => { e = await crearEntorno(); });
afterEach(async () => { await e.cerrar(); });

const reservar = async (auth: Record<string, string>, codigo: string) =>
  e.api().post('/api/reservas').set(auth).send({ vehiculoId: await e.idVehiculo(codigo) });

describe('T11 — Reservar (HU04)', () => {
  it('RN15: a las 10:00 reserva B-001 hasta las 10:10 y el vehículo queda reservado', async () => {
    const v = await e.vecino();
    const res = await reservar(v.auth, 'B-001');
    expect(res.status).toBe(201);
    expect(res.body.estado).toBe('activa');
    expect(new Date(res.body.venceEn).toISOString()).toBe('2026-11-16T13:10:00.000Z');
    expect((await e.estadoVehiculo('B-001')).estado).toBe('reservado');
  });

  it('RN07: a las 21:20 se puede reservar y a las 21:21 no', async () => {
    const v = await e.vecino();
    e.reloj.fijar('2026-11-17T00:21:00Z'); // 21:21 de Argentina
    const tarde = await reservar(v.auth, 'B-001');
    expect(tarde.status).toBe(409);
    expect(tarde.body.error.codigo).toBe('FUERA_DE_HORARIO');
    e.reloj.fijar('2026-11-17T00:20:00Z'); // 21:20
    expect((await reservar(v.auth, 'B-001')).status).toBe(201);
  });

  it('RN16: dos vecinos reservan el mismo vehículo al mismo tiempo y solo uno lo consigue', async () => {
    const a = await e.vecino();
    const b = await e.vecino();
    const id = await e.idVehiculo('B-002');
    const [r1, r2] = await Promise.all([
      e.api().post('/api/reservas').set(a.auth).send({ vehiculoId: id }),
      e.api().post('/api/reservas').set(b.auth).send({ vehiculoId: id }),
    ]);
    expect([r1.status, r2.status].sort()).toEqual([201, 409]);
    const perdedor = r1.status === 409 ? r1 : r2;
    expect(perdedor.body.error.codigo).toBe('VEHICULO_NO_DISPONIBLE');
    const { rows } = await e.db.query<{ n: number }>(`SELECT count(*)::int AS n FROM reservas WHERE estado = 'activa'`);
    expect(rows[0].n).toBe(1);
  });

  it('RN17: con una reserva activa no puede reservar otro; dos pedidos juntos del mismo vecino: solo uno', async () => {
    const v = await e.vecino();
    const [r1, r2] = await Promise.all([reservar(v.auth, 'B-001'), reservar(v.auth, 'B-002')]);
    expect([r1.status, r2.status].sort()).toEqual([201, 409]);
    expect((await reservar(v.auth, 'B-003')).body.error.codigo).toBe('YA_TIENE_RESERVA');
  });

  it('RN17: con un viaje en curso no puede reservar', async () => {
    const v = await e.vecino();
    await e.api().post('/api/viajes').set(v.auth).send({ vehiculoId: await e.idVehiculo('B-001') });
    expect((await reservar(v.auth, 'B-002')).body.error.codigo).toBe('YA_TIENE_VIAJE');
  });

  it('RN02: con 15 años no puede reservar un monopatín; con 16 cumplidos hoy sí', async () => {
    const quince = await e.vecino('2010-11-17');
    const dieciseis = await e.vecino('2010-11-16');
    const r1 = await reservar(quince.auth, 'M-001');
    expect(r1.status).toBe(403);
    expect(r1.body.error.codigo).toBe('EDAD_MONOPATIN');
    expect((await reservar(dieciseis.auth, 'M-001')).status).toBe(201);
    expect((await reservar(quince.auth, 'B-001')).status).toBe(201);
  });

  it('RN23: con deuda de $2999 puede reservar; con $3000 no', async () => {
    const v = await e.vecino();
    const operador = await e.operador();
    const b1 = await e.idVehiculo('B-001');
    // Deuda de $3000 armada con un viaje terminado.
    await e.db.query(
      `INSERT INTO viajes (usuario_id, vehiculo_id, estacion_origen_id, estacion_destino_id, inicio, fin, precio_fraccion, costo, estado)
       VALUES ($1, $2, 1, 1, now() - interval '3 hours', now() - interval '1 hour', 300, 3000, 'finalizado')`,
      [v.id, b1],
    );
    const conDeuda = await reservar(v.auth, 'B-001');
    expect(conDeuda.status).toBe(409);
    expect(conDeuda.body.error.codigo).toBe('DEUDA_PENDIENTE');
    await e.db.query(`INSERT INTO pagos (usuario_id, operador_id, monto, creado_en) VALUES ($1, $2, 1, now())`, [v.id, operador.id]);
    expect((await reservar(v.auth, 'B-001')).status).toBe(201);
  });

  it('vehículo en mantenimiento o inexistente', async () => {
    const v = await e.vecino();
    await e.db.query(`UPDATE vehiculos SET estado = 'en_mantenimiento' WHERE codigo = 'B-001'`);
    expect((await reservar(v.auth, 'B-001')).body.error.codigo).toBe('VEHICULO_NO_DISPONIBLE');
    expect((await e.api().post('/api/reservas').set(v.auth).send({ vehiculoId: 9999 })).status).toBe(404);
    expect((await e.api().post('/api/reservas').set(v.auth).send({ vehiculoId: 'uno' })).status).toBe(400);
  });
});

describe('T12 — Bloqueo por reservas vencidas (HU04)', () => {
  const dejarVencer = async (auth: Record<string, string>) => {
    expect((await reservar(auth, 'B-001')).status).toBe(201);
    e.reloj.avanzarMinutos(11);
  };

  it('RN19: con 3 vencidas en 7 días no puede reservar por 24 horas desde la última; sí puede retirar', async () => {
    const v = await e.vecino();
    await dejarVencer(v.auth); // vence 10:10
    await dejarVencer(v.auth); // vence 10:21
    await dejarVencer(v.auth); // vence 10:32
    const bloqueado = await reservar(v.auth, 'B-002');
    expect(bloqueado.status).toBe(409);
    expect(bloqueado.body.error.codigo).toBe('RESERVAS_BLOQUEADAS');
    expect(bloqueado.body.error.detalle.hasta).toBe('2026-11-17T13:32:00.000Z');
    expect((await e.api().post('/api/viajes').set(v.auth).send({ vehiculoId: await e.idVehiculo('B-002') })).status).toBe(201);
  });

  it('RN19: 24 horas después de la última vencida vuelve a poder reservar', async () => {
    const v = await e.vecino();
    await dejarVencer(v.auth);
    await dejarVencer(v.auth);
    await dejarVencer(v.auth);
    e.reloj.fijar('2026-11-17T13:31:59Z');
    expect((await reservar(v.auth, 'B-002')).status).toBe(409);
    e.reloj.fijar('2026-11-17T13:32:00Z');
    expect((await reservar(v.auth, 'B-002')).status).toBe(201);
  });

  it('RN19/RN20: las canceladas no cuentan; vencidas de hace más de 7 días tampoco', async () => {
    const v = await e.vecino();
    e.reloj.fijar('2026-11-06T13:00:00Z'); // 10 días antes
    await dejarVencer(v.auth);
    e.reloj.fijar(LUNES_10);
    await dejarVencer(v.auth);
    await dejarVencer(v.auth);
    const r = await reservar(v.auth, 'B-001');
    expect(r.status).toBe(201);
    expect((await e.api().post(`/api/reservas/${r.body.id}/cancelar`).set(v.auth)).status).toBe(200);
    expect((await reservar(v.auth, 'B-001')).status).toBe(201);
  });
});

describe('T13 — Cancelar (HU05)', () => {
  it('RN20: cancela su reserva activa y el vehículo vuelve a estar disponible', async () => {
    const v = await e.vecino();
    const r = await reservar(v.auth, 'B-003');
    const res = await e.api().post(`/api/reservas/${r.body.id}/cancelar`).set(v.auth);
    expect(res.status).toBe(200);
    expect(res.body.estado).toBe('cancelada');
    expect((await e.estadoVehiculo('B-003')).estado).toBe('disponible');
  });

  it('RN18/RN20: una reserva vencida ya no se puede cancelar', async () => {
    const v = await e.vecino();
    const r = await reservar(v.auth, 'B-003');
    e.reloj.avanzarMinutos(10);
    const res = await e.api().post(`/api/reservas/${r.body.id}/cancelar`).set(v.auth);
    expect(res.status).toBe(409);
    expect(res.body.error.codigo).toBe('RESERVA_NO_ACTIVA');
  });

  it('no puede cancelar la reserva de otro vecino', async () => {
    const a = await e.vecino();
    const b = await e.vecino();
    const r = await reservar(a.auth, 'B-003');
    expect((await e.api().post(`/api/reservas/${r.body.id}/cancelar`).set(b.auth)).status).toBe(404);
  });
});

import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { crearEntorno, type Entorno } from './entorno.js';

let e: Entorno;
beforeEach(async () => { e = await crearEntorno(); });
afterEach(async () => { await e.cerrar(); });

const retirar = async (auth: Record<string, string>, codigo: string) =>
  e.api().post('/api/viajes').set(auth).send({ vehiculoId: await e.idVehiculo(codigo) });
const devolver = async (auth: Record<string, string>, viajeId: number, estacion: string, falla?: boolean) =>
  e.api().post(`/api/viajes/${viajeId}/devolver`).set(auth).send({ estacionId: await e.idEstacion(estacion), falla });

describe('T14 — Retirar (HU06)', () => {
  it('RN21/RN22: retira el monopatín que reservó: empieza el viaje, el vehículo queda en uso y la reserva usada', async () => {
    const v = await e.vecino('2009-01-01'); // 17 años
    const reserva = await e.api().post('/api/reservas').set(v.auth).send({ vehiculoId: await e.idVehiculo('M-002') });
    e.reloj.avanzarMinutos(5);
    const res = await retirar(v.auth, 'M-002');
    expect(res.status).toBe(201);
    expect(res.body).toMatchObject({ estado: 'en_curso', precioFraccion: 500, reservaId: reserva.body.id });
    expect(await e.estadoVehiculo('M-002')).toEqual({ estado: 'en_uso', estacion: null });
    const { rows } = await e.db.query<{ estado: string }>(`SELECT estado FROM reservas WHERE id = $1`, [reserva.body.id]);
    expect(rows[0].estado).toBe('usada');
  });

  it('RN22: retira un vehículo disponible sin reserva', async () => {
    const v = await e.vecino();
    expect((await retirar(v.auth, 'B-003')).status).toBe(201);
  });

  it('RN22: no puede retirar un vehículo reservado por otro vecino', async () => {
    const a = await e.vecino();
    const b = await e.vecino();
    await e.api().post('/api/reservas').set(a.auth).send({ vehiculoId: await e.idVehiculo('B-004') });
    const res = await retirar(b.auth, 'B-004');
    expect(res.status).toBe(409);
    expect(res.body.error.codigo).toBe('VEHICULO_NO_DISPONIBLE');
  });

  it('RN17: si tiene reservado otro vehículo, no puede retirar uno distinto', async () => {
    const v = await e.vecino();
    await e.api().post('/api/reservas').set(v.auth).send({ vehiculoId: await e.idVehiculo('B-004') });
    expect((await retirar(v.auth, 'B-005')).body.error.codigo).toBe('YA_TIENE_RESERVA');
  });

  it('RN08: a las 21:30 puede retirar y a las 21:31 no', async () => {
    const v = await e.vecino();
    e.reloj.fijar('2026-11-17T00:31:00Z');
    expect((await retirar(v.auth, 'B-001')).body.error.codigo).toBe('FUERA_DE_HORARIO');
    e.reloj.fijar('2026-11-17T00:30:00Z');
    expect((await retirar(v.auth, 'B-001')).status).toBe(201);
  });

  it('RN23: con deuda de $3500 no puede retirar', async () => {
    const v = await e.vecino();
    await e.db.query(
      `INSERT INTO viajes (usuario_id, vehiculo_id, estacion_origen_id, estacion_destino_id, inicio, fin, precio_fraccion, costo, estado)
       VALUES ($1, 1, 1, 1, now(), now(), 500, 3500, 'finalizado')`,
      [v.id],
    );
    expect((await retirar(v.auth, 'B-001')).body.error.codigo).toBe('DEUDA_PENDIENTE');
  });

  it('RN17: con un viaje en curso no puede retirar otro', async () => {
    const v = await e.vecino();
    await retirar(v.auth, 'B-001');
    expect((await retirar(v.auth, 'B-002')).body.error.codigo).toBe('YA_TIENE_VIAJE');
  });
});

describe('T15 — Devolver (HU07)', () => {
  it('RN27/RN31: bici retirada a las 10:00 y devuelta a las 10:16 en el Club Social cuesta $600 y suma deuda', async () => {
    const v = await e.vecino();
    const viaje = await retirar(v.auth, 'B-001');
    e.reloj.avanzarMinutos(16);
    const res = await devolver(v.auth, viaje.body.id, 'Club Social');
    expect(res.status).toBe(200);
    expect(res.body.viaje).toMatchObject({ estado: 'finalizado', costo: 600, estacionDestinoNombre: 'Club Social' });
    expect(res.body.deuda).toBe(600);
    expect(await e.estadoVehiculo('B-001')).toEqual({ estado: 'disponible', estacion: 'Club Social' });
  });

  it('RN28: monopatín de 10:00 a 12:10 cuesta $5000', async () => {
    const v = await e.vecino();
    const viaje = await retirar(v.auth, 'M-001');
    e.reloj.avanzarMinutos(130);
    const res = await devolver(v.auth, viaje.body.id, 'Plaza Central');
    expect(res.body.viaje.costo).toBe(5000);
    expect(res.body.detalleCosto).toMatchObject({ fracciones: 9, fraccionesConRecargo: 1 });
  });

  it('RN29: 1 minuto y vuelta a la misma estación no se cobra', async () => {
    const v = await e.vecino();
    const viaje = await retirar(v.auth, 'B-001');
    e.reloj.avanzarSegundos(60);
    expect((await devolver(v.auth, viaje.body.id, 'Plaza Central')).body.viaje.costo).toBe(0);
  });

  it('RN24: en una estación llena no se devuelve y se informan las estaciones con lugar', async () => {
    const v = await e.vecino();
    const viaje = await retirar(v.auth, 'B-006');
    // Se llena el Club Social (capacidad 6: queda M-003, se agregan 5 bicis).
    const club = await e.idEstacion('Club Social');
    for (let i = 60; i < 65; i++) await e.db.query(`INSERT INTO vehiculos (codigo, tipo, estado, estacion_id) VALUES ($1, 'bicicleta', 'disponible', $2)`, [`B-0${i}`, club]);
    const res = await devolver(v.auth, viaje.body.id, 'Club Social');
    expect(res.status).toBe(409);
    expect(res.body.error.codigo).toBe('ESTACION_LLENA');
    expect(res.body.error.detalle.estacionesConLugar.map((x: { nombre: string }) => x.nombre)).toEqual(['Plaza Central', 'Escuela Técnica', 'Estación de Tren']);
    expect((await e.estadoVehiculo('B-006')).estado).toBe('en_uso');
  });

  it('RN24: dos vecinos devuelven a la vez en una estación con un solo lugar: solo uno lo logra', async () => {
    const a = await e.vecino();
    const b = await e.vecino();
    const va = await retirar(a.auth, 'B-001');
    const vb = await retirar(b.auth, 'B-002');
    const club = await e.idEstacion('Club Social');
    for (let i = 60; i < 63; i++) await e.db.query(`INSERT INTO vehiculos (codigo, tipo, estado, estacion_id) VALUES ($1, 'bicicleta', 'disponible', $2)`, [`B-0${i}`, club]);
    // El Club Social tiene 6 anclajes: B-006, M-003 y las 3 nuevas ocupan 5; queda 1 libre.
    const [r1, r2] = await Promise.all([
      e.api().post(`/api/viajes/${va.body.id}/devolver`).set(a.auth).send({ estacionId: club }),
      e.api().post(`/api/viajes/${vb.body.id}/devolver`).set(b.auth).send({ estacionId: club }),
    ]);
    expect([r1.status, r2.status].sort()).toEqual([200, 409]);
  });

  it('RN25: con falla informada el vehículo queda en mantenimiento en esa estación', async () => {
    const v = await e.vecino();
    const viaje = await retirar(v.auth, 'B-001');
    e.reloj.avanzarMinutos(20);
    await devolver(v.auth, viaje.body.id, 'Escuela Técnica', true);
    expect(await e.estadoVehiculo('B-001')).toEqual({ estado: 'en_mantenimiento', estacion: 'Escuela Técnica' });
  });

  it('RN30: si la tarifa cambia durante el viaje se cobra la de cuando empezó', async () => {
    const v = await e.vecino();
    const op = await e.operador();
    const viaje = await retirar(v.auth, 'B-001');
    await e.api().put('/api/operador/tarifas/bicicleta').set(op.auth).send({ precioFraccion: 400 });
    e.reloj.avanzarMinutos(10);
    expect((await devolver(v.auth, viaje.body.id, 'Club Social')).body.viaje.costo).toBe(300);
  });

  it('RN09/RN23: a las 23:00 y con deuda alta igual puede devolver', async () => {
    const v = await e.vecino();
    const viaje = await retirar(v.auth, 'B-001');
    await e.db.query(
      `INSERT INTO viajes (usuario_id, vehiculo_id, estacion_origen_id, estacion_destino_id, inicio, fin, precio_fraccion, costo, estado)
       VALUES ($1, 2, 1, 1, now(), now(), 500, 3500, 'finalizado')`,
      [v.id],
    );
    e.reloj.fijar('2026-11-17T02:00:00Z'); // 23:00 de Argentina
    const res = await devolver(v.auth, viaje.body.id, 'Plaza Central');
    expect(res.status).toBe(200);
    // De 10:00 a 23:00 son 780 minutos = 52 fracciones: 8 a tarifa y 44 con recargo.
    expect(res.body.deuda).toBe(3500 + 8 * 300 + 44 * 600);
  });

  it('no puede devolver un viaje ajeno ni uno ya terminado', async () => {
    const a = await e.vecino();
    const b = await e.vecino();
    const viaje = await retirar(a.auth, 'B-001');
    expect((await devolver(b.auth, viaje.body.id, 'Plaza Central')).status).toBe(404);
    e.reloj.avanzarMinutos(5);
    await devolver(a.auth, viaje.body.id, 'Plaza Central');
    expect((await devolver(a.auth, viaje.body.id, 'Plaza Central')).body.error.codigo).toBe('VIAJE_TERMINADO');
  });
});

describe('T16 — Mi actividad e historial (HU08)', () => {
  it('con reserva activa muestra el vehículo, la estación y cuánto falta para que venza', async () => {
    const v = await e.vecino();
    await e.api().post('/api/reservas').set(v.auth).send({ vehiculoId: await e.idVehiculo('B-002') });
    e.reloj.avanzarMinutos(3);
    const res = await e.api().get('/api/yo').set(v.auth);
    expect(res.body.reservaActiva).toMatchObject({ vehiculoCodigo: 'B-002', estacionNombre: 'Plaza Central', segundosRestantes: 420 });
    expect(res.body.viajeEnCurso).toBeNull();
  });

  it('con viaje en curso muestra el costo hasta el momento y si pasó los 120 minutos', async () => {
    const v = await e.vecino();
    await retirar(v.auth, 'B-001');
    e.reloj.avanzarMinutos(125);
    const res = await e.api().get('/api/yo').set(v.auth);
    expect(res.body.viajeEnCurso).toMatchObject({ minutos: 125, fracciones: 9, costoHastaAhora: 8 * 300 + 600, pasoDuracionMaxima: true });
  });

  it('RN31: deuda e historial de viajes y pagos', async () => {
    const v = await e.vecino();
    const op = await e.operador();
    const viaje = await retirar(v.auth, 'B-001');
    e.reloj.avanzarMinutos(16);
    await devolver(v.auth, viaje.body.id, 'Club Social');
    await e.api().post('/api/operador/pagos').set(op.auth).send({ usuarioId: v.id, monto: 200 });
    const res = await e.api().get('/api/yo/historial').set(v.auth);
    expect(res.body.deuda).toBe(400);
    expect(res.body.viajes).toHaveLength(1);
    expect(res.body.pagos.map((p: { monto: number }) => p.monto)).toEqual([200]);
  });
});

describe('H14 — El historial avisa cuántos viajes y pagos hay en total', () => {
  it('devuelve los últimos 100 viajes y 100 pagos, y además el total de cada uno', async () => {
    const v = await e.vecino();
    const op = await e.operador();
    const estacion = await e.idEstacion('Plaza Central');
    const vehiculo = await e.idVehiculo('B-003');
    // 101 viajes terminados y 101 pagos cargados directo en la base (por la API llevaría 202 pedidos).
    await e.db.query(
      `INSERT INTO viajes (usuario_id, vehiculo_id, estacion_origen_id, estacion_destino_id, inicio, fin, precio_fraccion, costo, estado)
       SELECT $1, $2, $3, $3, now() - make_interval(hours => n), now() - make_interval(hours => n) + make_interval(mins => 10), 300, 300, 'finalizado'
       FROM generate_series(1, 101) AS n`,
      [v.id, vehiculo, estacion],
    );
    await e.db.query(
      `INSERT INTO pagos (usuario_id, operador_id, monto, creado_en) SELECT $1, $2, 1, now() - make_interval(hours => n) FROM generate_series(1, 101) AS n`,
      [v.id, op.id],
    );
    const res = await e.api().get('/api/yo/historial').set(v.auth);
    expect(res.body.viajes).toHaveLength(100);
    expect(res.body.pagos).toHaveLength(100);
    expect(res.body.totalViajes).toBe(101);
    expect(res.body.totalPagos).toBe(101);
  });
});

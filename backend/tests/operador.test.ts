import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { crearEntorno, type Entorno } from './entorno.js';

let e: Entorno;
let op: { id: number; auth: Record<string, string> };
beforeEach(async () => { e = await crearEntorno(); op = await e.operador(); });
afterEach(async () => { await e.cerrar(); });

describe('T17 — Estado del sistema y estaciones (HU09, HU10)', () => {
  it('HU09: el operador ve cada estación con su ocupación y cada vehículo con su estado', async () => {
    const res = await e.api().get('/api/operador/estado').set(op.auth);
    expect(res.status).toBe(200);
    expect(res.body.estaciones[0]).toMatchObject({ nombre: 'Plaza Central', capacidad: 10, ocupados: 4, anclajesLibres: 6 });
    expect(res.body.vehiculos).toHaveLength(12);
    expect(res.body.vehiculos[0]).toMatchObject({ codigo: 'B-001', estado: 'disponible', estacionNombre: 'Plaza Central' });
  });

  it('RN13: crea la estación Biblioteca con 5 anclajes libres; nombre repetido da 409', async () => {
    const res = await e.api().post('/api/operador/estaciones').set(op.auth).send({ nombre: 'Biblioteca', direccion: 'Los Tilos 10', capacidad: 5 });
    expect(res.status).toBe(201);
    expect(res.body).toMatchObject({ nombre: 'Biblioteca', anclajesLibres: 5 });
    const repetida = await e.api().post('/api/operador/estaciones').set(op.auth).send({ nombre: 'Biblioteca', direccion: 'Otra', capacidad: 5 });
    expect(repetida.body.error.codigo).toBe('ESTACION_REPETIDA');
  });

  it('RN12: no puede bajar la capacidad por debajo de los ocupados; sí al número exacto', async () => {
    const plaza = await e.idEstacion('Plaza Central'); // 4 ocupados
    const menor = await e.api().patch(`/api/operador/estaciones/${plaza}`).set(op.auth).send({ capacidad: 3 });
    expect(menor.status).toBe(409);
    expect(menor.body.error.codigo).toBe('CAPACIDAD_INSUFICIENTE');
    const exacta = await e.api().patch(`/api/operador/estaciones/${plaza}`).set(op.auth).send({ capacidad: 4 });
    expect(exacta.body).toMatchObject({ capacidad: 4, anclajesLibres: 0 });
    expect((await e.api().patch(`/api/operador/estaciones/${plaza}`).set(op.auth).send({ capacidad: 51 })).status).toBe(400);
  });
});

describe('T18 — Alta de vehículos y mantenimiento (HU11, HU12)', () => {
  it('RN14: da de alta B-010 disponible en la Escuela Técnica', async () => {
    const res = await e.api().post('/api/operador/vehiculos').set(op.auth).send({ codigo: 'B-010', tipo: 'bicicleta', estacionId: await e.idEstacion('Escuela Técnica') });
    expect(res.status).toBe(201);
    expect(await e.estadoVehiculo('B-010')).toEqual({ estado: 'disponible', estacion: 'Escuela Técnica' });
  });

  it('RN14: un monopatín con código B-011 se rechaza; un código repetido da 409; una estación llena también', async () => {
    const escuela = await e.idEstacion('Escuela Técnica');
    expect((await e.api().post('/api/operador/vehiculos').set(op.auth).send({ codigo: 'B-011', tipo: 'monopatin', estacionId: escuela })).status).toBe(400);
    expect((await e.api().post('/api/operador/vehiculos').set(op.auth).send({ codigo: 'B-001', tipo: 'bicicleta', estacionId: escuela })).body.error.codigo).toBe('CODIGO_REPETIDO');
    await e.api().patch(`/api/operador/estaciones/${escuela}`).set(op.auth).send({ capacidad: 3 });
    expect((await e.api().post('/api/operador/vehiculos').set(op.auth).send({ codigo: 'M-020', tipo: 'monopatin', estacionId: escuela })).body.error.codigo).toBe('ESTACION_LLENA');
  });

  it('RN33: un vehículo reservado pasa a mantenimiento, la reserva se cancela y no cuenta como vencida', async () => {
    const v = await e.vecino();
    const b2 = await e.idVehiculo('B-002');
    await e.api().post('/api/reservas').set(v.auth).send({ vehiculoId: b2 });
    const res = await e.api().post(`/api/operador/vehiculos/${b2}/mantenimiento`).set(op.auth);
    expect(res.status).toBe(200);
    expect(res.body.reservaCancelada).toBe(true);
    expect((await e.estadoVehiculo('B-002')).estado).toBe('en_mantenimiento');
    const { rows } = await e.db.query<{ estado: string }>(`SELECT estado FROM reservas`);
    expect(rows.map((r) => r.estado)).toEqual(['cancelada']);
  });

  it('RN33: un vehículo en uso no se puede mandar a mantenimiento', async () => {
    const v = await e.vecino();
    const m1 = await e.idVehiculo('M-001');
    await e.api().post('/api/viajes').set(v.auth).send({ vehiculoId: m1 });
    const res = await e.api().post(`/api/operador/vehiculos/${m1}/mantenimiento`).set(op.auth);
    expect(res.status).toBe(409);
    expect(res.body.error.codigo).toBe('VEHICULO_EN_USO');
  });

  it('RN34: reactivar deja el vehículo disponible; reactivar uno disponible da 409', async () => {
    const b2 = await e.idVehiculo('B-002');
    await e.api().post(`/api/operador/vehiculos/${b2}/mantenimiento`).set(op.auth);
    expect((await e.api().post(`/api/operador/vehiculos/${b2}/reactivar`).set(op.auth)).status).toBe(200);
    expect((await e.estadoVehiculo('B-002')).estado).toBe('disponible');
    expect((await e.api().post(`/api/operador/vehiculos/${b2}/reactivar`).set(op.auth)).body.error.codigo).toBe('NO_EN_MANTENIMIENTO');
  });
});

describe('T19 — Deudores y pagos (HU13)', () => {
  const generarDeuda = async (monto: number) => {
    const v = await e.vecino();
    await e.db.query(
      `INSERT INTO viajes (usuario_id, vehiculo_id, estacion_origen_id, estacion_destino_id, inicio, fin, precio_fraccion, costo, estado)
       VALUES ($1, 1, 1, 1, now(), now(), 300, $2, 'finalizado')`,
      [v.id, monto],
    );
    return v;
  };

  it('RN32: con deuda de $1800, un pago de $1000 la deja en $800', async () => {
    const v = await generarDeuda(1800);
    const res = await e.api().post('/api/operador/pagos').set(op.auth).send({ usuarioId: v.id, monto: 1000 });
    expect(res.status).toBe(201);
    expect(res.body.deudaNueva).toBe(800);
  });

  it('RN32: un pago mayor a la deuda o de $0 se rechaza; igual a la deuda se acepta', async () => {
    const v = await generarDeuda(800);
    expect((await e.api().post('/api/operador/pagos').set(op.auth).send({ usuarioId: v.id, monto: 900 })).body.error.codigo).toBe('PAGO_MAYOR_A_DEUDA');
    expect((await e.api().post('/api/operador/pagos').set(op.auth).send({ usuarioId: v.id, monto: 0 })).status).toBe(400);
    expect((await e.api().post('/api/operador/pagos').set(op.auth).send({ usuarioId: v.id, monto: 800 })).body.deudaNueva).toBe(0);
  });

  it('RN32: dos pagos simultáneos que juntos superan la deuda: solo uno pasa', async () => {
    const v = await generarDeuda(1000);
    const [r1, r2] = await Promise.all([
      e.api().post('/api/operador/pagos').set(op.auth).send({ usuarioId: v.id, monto: 700 }),
      e.api().post('/api/operador/pagos').set(op.auth).send({ usuarioId: v.id, monto: 700 }),
    ]);
    expect([r1.status, r2.status].sort()).toEqual([201, 409]);
  });

  it('RN31: la lista de deudores muestra solo deudas mayores a 0, de mayor a menor', async () => {
    await generarDeuda(500);
    await generarDeuda(2500);
    await e.vecino(); // sin deuda
    const res = await e.api().get('/api/operador/deudores').set(op.auth);
    expect(res.body.map((d: { deuda: number }) => d.deuda)).toEqual([2500, 500]);
  });

  it('RN23: cada deudor indica si está bloqueado (el frontend no repite el límite)', async () => {
    await generarDeuda(2999);
    await generarDeuda(3000);
    const res = await e.api().get('/api/operador/deudores').set(op.auth);
    expect(res.body.map((d: { deuda: number; bloqueado: boolean }) => [d.deuda, d.bloqueado])).toEqual([[3000, true], [2999, false]]);
  });
});

describe('T20 — Tarifas (HU14)', () => {
  it('RN26/RN30: cambia la tarifa de bicicleta a $350 y los viajes nuevos se cobran así', async () => {
    const res = await e.api().put('/api/operador/tarifas/bicicleta').set(op.auth).send({ precioFraccion: 350 });
    expect(res.body.precioFraccion).toBe(350);
    const v = await e.vecino();
    const viaje = await e.api().post('/api/viajes').set(v.auth).send({ vehiculoId: await e.idVehiculo('B-001') });
    expect(viaje.body.precioFraccion).toBe(350);
  });

  it('RN26: $0, $150 000 o un tipo inexistente se rechazan', async () => {
    expect((await e.api().put('/api/operador/tarifas/bicicleta').set(op.auth).send({ precioFraccion: 0 })).status).toBe(400);
    expect((await e.api().put('/api/operador/tarifas/bicicleta').set(op.auth).send({ precioFraccion: 150000 })).status).toBe(400);
    expect((await e.api().put('/api/operador/tarifas/patineta').set(op.auth).send({ precioFraccion: 100 })).status).toBe(404);
  });
});

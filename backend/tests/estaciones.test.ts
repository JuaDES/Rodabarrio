import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { crearEntorno, type Entorno } from './entorno.js';

let e: Entorno;
beforeAll(async () => { e = await crearEntorno(); });
afterAll(async () => { await e.cerrar(); });

describe('T01 — Proyecto y salud de la API', () => {
  it('GET /api/salud responde 200 { ok: true }; una ruta inexistente responde 404 con el formato de error', async () => {
    const salud = await e.api().get('/api/salud');
    expect(salud.status).toBe(200);
    expect(salud.body).toEqual({ ok: true });
    const inexistente = await e.api().get('/api/no-existe');
    expect(inexistente.status).toBe(404);
    expect(inexistente.body.error.codigo).toBe('RUTA_INEXISTENTE');
  });
});

describe('T09 — Estaciones y disponibilidad (HU03)', () => {
  it('RN04: se pueden ver sin sesión', async () => {
    const res = await e.api().get('/api/estaciones');
    expect(res.status).toBe(200);
    expect(res.body.map((x: { nombre: string }) => x.nombre)).toEqual(['Plaza Central', 'Escuela Técnica', 'Club Social', 'Estación de Tren']);
  });

  it('RN10/RN11: ejemplo de HU03 — 3 bicicletas disponibles, 0 monopatines y 5 anclajes libres', async () => {
    // Plaza Central (capacidad 10): B-001..B-003 y M-001. Se agrega una bicicleta en mantenimiento,
    // se reserva M-001 y queda: 3 bicis disponibles, 1 monopatín reservado, 1 bici en mantenimiento.
    const plaza = await e.idEstacion('Plaza Central');
    await e.db.query(`INSERT INTO vehiculos (codigo, tipo, estado, estacion_id) VALUES ('B-050', 'bicicleta', 'en_mantenimiento', $1)`, [plaza]);
    const vecino = await e.vecino();
    expect((await e.api().post('/api/reservas').set(vecino.auth).send({ vehiculoId: await e.idVehiculo('M-001') })).status).toBe(201);

    const res = await e.api().get(`/api/estaciones/${plaza}`);
    expect(res.body).toMatchObject({ capacidad: 10, ocupados: 5, anclajesLibres: 5, bicicletasDisponibles: 3, monopatinesDisponibles: 0, reservados: 1, enMantenimiento: 1 });
    expect(res.body.vehiculosDisponibles.map((v: { codigo: string }) => v.codigo)).toEqual(['B-001', 'B-002', 'B-003']);
  });

  it('T10 — RN18: cuando la reserva vence, el vehículo vuelve a aparecer disponible', async () => {
    e.reloj.avanzarMinutos(10);
    const res = await e.api().get(`/api/estaciones/${await e.idEstacion('Plaza Central')}`);
    expect(res.body.monopatinesDisponibles).toBe(1);
    expect(res.body.reservados).toBe(0);
    const { rows } = await e.db.query<{ estado: string }>(`SELECT estado FROM reservas`);
    expect(rows.map((r) => r.estado)).toEqual(['vencida']);
  });

  it('estación inexistente da 404 e identificador inválido 400', async () => {
    expect((await e.api().get('/api/estaciones/999')).status).toBe(404);
    expect((await e.api().get('/api/estaciones/abc')).status).toBe(400);
    // Hallazgo del revisor: un id más grande que un SERIAL hacía fallar la consulta con 500.
    expect((await e.api().get('/api/estaciones/3000000000')).status).toBe(400);
  });
});

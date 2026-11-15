import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { migrar } from '../src/db/migrar.js';
import { asegurarOperadorInicial } from '../src/services/auth.service.js';
import { OPERADOR, crearEntorno, type Entorno } from './entorno.js';

let e: Entorno;
beforeAll(async () => { e = await crearEntorno(); });
afterAll(async () => { await e.cerrar(); });

const falla = async (sql: string, params: unknown[] = []) => {
  try {
    await e.db.query(sql, params);
    return false;
  } catch {
    return true;
  }
};

describe('T02 — Restricciones de la base', () => {
  it('migrar dos veces no vuelve a aplicar nada', async () => {
    expect(await migrar(e.db)).toEqual([]);
  });

  it('RN16: dos reservas activas del mismo vehículo fallan; dos canceladas no', async () => {
    const vecino = await e.vecino();
    const b1 = await e.idVehiculo('B-001');
    await e.db.query(`INSERT INTO reservas (usuario_id, vehiculo_id, creada_en, vence_en, estado) VALUES ($1, $2, now(), now() + interval '10 min', 'cancelada')`, [vecino.id, b1]);
    await e.db.query(`INSERT INTO reservas (usuario_id, vehiculo_id, creada_en, vence_en, estado) VALUES ($1, $2, now(), now() + interval '10 min', 'cancelada')`, [vecino.id, b1]);
    await e.db.query(`INSERT INTO reservas (usuario_id, vehiculo_id, creada_en, vence_en, estado) VALUES ($1, $2, now(), now() + interval '10 min', 'activa')`, [vecino.id, b1]);
    const otro = await e.vecino();
    expect(await falla(`INSERT INTO reservas (usuario_id, vehiculo_id, creada_en, vence_en, estado) VALUES ($1, $2, now(), now() + interval '10 min', 'activa')`, [otro.id, b1])).toBe(true);
    await e.db.query(`DELETE FROM reservas`);
  });

  it('RN10: un vehículo en uso no puede tener estación y uno disponible tiene que tenerla', async () => {
    expect(await falla(`UPDATE vehiculos SET estado = 'en_uso' WHERE codigo = 'B-002'`)).toBe(true);
    expect(await falla(`UPDATE vehiculos SET estacion_id = NULL WHERE codigo = 'B-002'`)).toBe(true);
  });

  it('RN14: el código tiene que coincidir con el tipo', async () => {
    expect(await falla(`INSERT INTO vehiculos (codigo, tipo, estado, estacion_id) VALUES ('B-099', 'monopatin', 'disponible', 1)`)).toBe(true);
    expect(await falla(`INSERT INTO vehiculos (codigo, tipo, estado, estacion_id) VALUES ('B-99', 'bicicleta', 'disponible', 1)`)).toBe(true);
  });

  it('RN12: la capacidad va de 1 a 50', async () => {
    expect(await falla(`UPDATE estaciones SET capacidad = 0 WHERE id = 1`)).toBe(true);
    expect(await falla(`UPDATE estaciones SET capacidad = 51 WHERE id = 1`)).toBe(true);
  });

  it('RN26 y RN32: tarifa de 0 y pago de 0 fallan', async () => {
    expect(await falla(`UPDATE tarifas SET precio_fraccion = 0`)).toBe(true);
    const vecino = await e.vecino();
    expect(await falla(`INSERT INTO pagos (usuario_id, operador_id, monto, creado_en) VALUES ($1, $1, 0, now())`, [vecino.id])).toBe(true);
  });
});

describe('T06 — Datos iniciales y operador inicial', () => {
  it('hay 4 estaciones, 12 vehículos disponibles y las tarifas de $300 y $500', async () => {
    const { rows: est } = await e.db.query<{ n: number }>('SELECT count(*)::int AS n FROM estaciones');
    const { rows: veh } = await e.db.query<{ n: number }>(`SELECT count(*)::int AS n FROM vehiculos WHERE estado = 'disponible'`);
    const tarifas = await e.api().get('/api/tarifas');
    expect(est[0].n).toBe(4);
    expect(veh[0].n).toBe(12);
    expect(tarifas.body.map((t: { tipo: string; precioFraccion: number }) => [t.tipo, t.precioFraccion])).toEqual([['bicicleta', 300], ['monopatin', 500]]);
  });

  it('RN03: el operador inicial se crea una sola vez aunque el servidor arranque de nuevo', async () => {
    expect(await asegurarOperadorInicial(e.ctx, OPERADOR)).toBe(false);
    const { rows } = await e.db.query<{ n: number }>(`SELECT count(*)::int AS n FROM usuarios WHERE rol = 'operador'`);
    expect(rows[0].n).toBe(1);
  });
});

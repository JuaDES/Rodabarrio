import type { Consultable } from '../db/db.js';
import type { TipoVehiculo } from '../domain/tipos.js';

// Tarifas, deuda y pagos.
export interface Tarifa {
  tipo: TipoVehiculo;
  precioFraccion: number;
  actualizadaEn: Date;
}

export interface Pago {
  id: number;
  usuarioId: number;
  monto: number;
  creadoEn: Date;
}

export interface Deudor {
  id: number;
  nombre: string;
  email: string;
  deuda: number;
}

const DEUDA_SQL = `
  COALESCE((SELECT SUM(costo) FROM viajes WHERE usuario_id = u.id AND estado = 'finalizado'), 0)
  - COALESCE((SELECT SUM(monto) FROM pagos WHERE usuario_id = u.id), 0)`;

export const cuentasRepo = {
  async tarifas(q: Consultable): Promise<Tarifa[]> {
    const { rows } = await q.query<Tarifa>(
      `SELECT tipo, precio_fraccion AS "precioFraccion", actualizada_en AS "actualizadaEn" FROM tarifas ORDER BY tipo`,
    );
    return rows;
  },

  async precioDe(q: Consultable, tipo: TipoVehiculo): Promise<number> {
    const { rows } = await q.query<{ precio: number }>(`SELECT precio_fraccion AS precio FROM tarifas WHERE tipo = $1`, [tipo]);
    return rows[0].precio;
  },

  async cambiarTarifa(q: Consultable, tipo: TipoVehiculo, precio: number, instante: Date): Promise<Tarifa | undefined> {
    const { rows } = await q.query<Tarifa>(
      `UPDATE tarifas SET precio_fraccion = $2, actualizada_en = $3 WHERE tipo = $1
       RETURNING tipo, precio_fraccion AS "precioFraccion", actualizada_en AS "actualizadaEn"`,
      [tipo, precio, instante],
    );
    return rows[0];
  },

  /** RN31: deuda = costos de viajes terminados − pagos. */
  async deudaDe(q: Consultable, usuarioId: number): Promise<number> {
    const { rows } = await q.query<{ deuda: number }>(`SELECT (${DEUDA_SQL})::int AS deuda FROM usuarios u WHERE u.id = $1`, [usuarioId]);
    return rows[0]?.deuda ?? 0;
  },

  async deudores(q: Consultable): Promise<Deudor[]> {
    const { rows } = await q.query<Deudor>(
      `SELECT * FROM (SELECT u.id, u.nombre, u.email, (${DEUDA_SQL})::int AS deuda FROM usuarios u WHERE u.rol = 'vecino') d
       WHERE deuda > 0 ORDER BY deuda DESC, nombre`,
    );
    return rows;
  },

  async crearPago(q: Consultable, d: { usuarioId: number; operadorId: number; monto: number; creadoEn: Date }): Promise<Pago> {
    const { rows } = await q.query<Pago>(
      `INSERT INTO pagos (usuario_id, operador_id, monto, creado_en) VALUES ($1, $2, $3, $4)
       RETURNING id, usuario_id AS "usuarioId", monto, creado_en AS "creadoEn"`,
      [d.usuarioId, d.operadorId, d.monto, d.creadoEn],
    );
    return rows[0];
  },

  async contarPagosDe(q: Consultable, usuarioId: number): Promise<number> {
    const { rows } = await q.query<{ n: number }>('SELECT count(*)::int AS n FROM pagos WHERE usuario_id = $1', [usuarioId]);
    return rows[0].n;
  },

  async pagosDe(q: Consultable, usuarioId: number): Promise<Pago[]> {
    const { rows } = await q.query<Pago>(
      `SELECT id, usuario_id AS "usuarioId", monto, creado_en AS "creadoEn" FROM pagos WHERE usuario_id = $1 ORDER BY creado_en DESC LIMIT 100`,
      [usuarioId],
    );
    return rows;
  },
};

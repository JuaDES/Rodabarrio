import type { Consultable } from '../db/db.js';
import type { EstadoReserva, TipoVehiculo } from '../domain/tipos.js';

export interface Reserva {
  id: number;
  usuarioId: number;
  vehiculoId: number;
  creadaEn: Date;
  venceEn: Date;
  estado: EstadoReserva;
}

export interface ReservaDetallada extends Reserva {
  vehiculoCodigo: string;
  vehiculoTipo: TipoVehiculo;
  estacionId: number;
  estacionNombre: string;
}

const COLUMNAS = `r.id, r.usuario_id AS "usuarioId", r.vehiculo_id AS "vehiculoId", r.creada_en AS "creadaEn", r.vence_en AS "venceEn", r.estado`;

export const reservasRepo = {
  async crear(q: Consultable, d: { usuarioId: number; vehiculoId: number; creadaEn: Date; venceEn: Date }): Promise<Reserva> {
    const { rows } = await q.query<Reserva>(
      `INSERT INTO reservas AS r (usuario_id, vehiculo_id, creada_en, vence_en, estado)
       VALUES ($1, $2, $3, $4, 'activa') RETURNING ${COLUMNAS}`,
      [d.usuarioId, d.vehiculoId, d.creadaEn, d.venceEn],
    );
    return rows[0];
  },

  async activaDeUsuario(q: Consultable, usuarioId: number): Promise<ReservaDetallada | undefined> {
    const { rows } = await q.query<ReservaDetallada>(
      `SELECT ${COLUMNAS}, v.codigo AS "vehiculoCodigo", v.tipo AS "vehiculoTipo", e.id AS "estacionId", e.nombre AS "estacionNombre"
       FROM reservas r JOIN vehiculos v ON v.id = r.vehiculo_id JOIN estaciones e ON e.id = v.estacion_id
       WHERE r.usuario_id = $1 AND r.estado = 'activa'`,
      [usuarioId],
    );
    return rows[0];
  },

  async activaDeVehiculo(q: Consultable, vehiculoId: number): Promise<Reserva | undefined> {
    const { rows } = await q.query<Reserva>(`SELECT ${COLUMNAS} FROM reservas r WHERE r.vehiculo_id = $1 AND r.estado = 'activa'`, [vehiculoId]);
    return rows[0];
  },

  async bloquear(q: Consultable, id: number): Promise<Reserva | undefined> {
    const { rows } = await q.query<Reserva>(`SELECT ${COLUMNAS} FROM reservas r WHERE r.id = $1 FOR UPDATE`, [id]);
    return rows[0];
  },

  async finalizar(q: Consultable, id: number, estado: Exclude<EstadoReserva, 'activa'>, instante: Date): Promise<void> {
    await q.query(`UPDATE reservas SET estado = $2, finalizada_en = $3 WHERE id = $1`, [id, estado, instante]);
  },

  /** RN18: marca vencidas las reservas activas cuyo vencimiento ya pasó. Devuelve sus vehículos. */
  async vencerHasta(q: Consultable, instante: Date): Promise<number[]> {
    const { rows } = await q.query<{ vehiculoId: number }>(
      `UPDATE reservas SET estado = 'vencida', finalizada_en = vence_en
       WHERE estado = 'activa' AND vence_en <= $1 RETURNING vehiculo_id AS "vehiculoId"`,
      [instante],
    );
    return rows.map((r) => r.vehiculoId);
  },

  /** RN19: vencimientos de reservas vencidas del usuario desde un instante, del más reciente al más viejo. */
  async vencidasDesde(q: Consultable, usuarioId: number, desde: Date): Promise<Date[]> {
    const { rows } = await q.query<{ venceEn: Date }>(
      `SELECT vence_en AS "venceEn" FROM reservas
       WHERE usuario_id = $1 AND estado = 'vencida' AND vence_en > $2 ORDER BY vence_en DESC`,
      [usuarioId, desde],
    );
    return rows.map((r) => new Date(r.venceEn));
  },
};

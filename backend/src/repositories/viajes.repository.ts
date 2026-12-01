import type { Consultable } from '../db/db.js';
import type { TipoVehiculo } from '../domain/tipos.js';

export interface Viaje {
  id: number;
  usuarioId: number;
  vehiculoId: number;
  reservaId: number | null;
  estacionOrigenId: number;
  estacionDestinoId: number | null;
  inicio: Date;
  fin: Date | null;
  precioFraccion: number;
  costo: number | null;
  fallaInformada: boolean;
  estado: 'en_curso' | 'finalizado';
}

export interface ViajeDetallado extends Viaje {
  vehiculoCodigo: string;
  vehiculoTipo: TipoVehiculo;
  estacionOrigenNombre: string;
  estacionDestinoNombre: string | null;
}

const COLUMNAS = `vi.id, vi.usuario_id AS "usuarioId", vi.vehiculo_id AS "vehiculoId", vi.reserva_id AS "reservaId",
  vi.estacion_origen_id AS "estacionOrigenId", vi.estacion_destino_id AS "estacionDestinoId", vi.inicio, vi.fin,
  vi.precio_fraccion AS "precioFraccion", vi.costo, vi.falla_informada AS "fallaInformada", vi.estado`;

const DETALLE = `${COLUMNAS}, v.codigo AS "vehiculoCodigo", v.tipo AS "vehiculoTipo",
  eo.nombre AS "estacionOrigenNombre", ed.nombre AS "estacionDestinoNombre"
  FROM viajes vi JOIN vehiculos v ON v.id = vi.vehiculo_id
  JOIN estaciones eo ON eo.id = vi.estacion_origen_id LEFT JOIN estaciones ed ON ed.id = vi.estacion_destino_id`;

export const viajesRepo = {
  async crear(q: Consultable, d: { usuarioId: number; vehiculoId: number; reservaId: number | null; estacionOrigenId: number; inicio: Date; precioFraccion: number }): Promise<Viaje> {
    const { rows } = await q.query<Viaje>(
      `INSERT INTO viajes AS vi (usuario_id, vehiculo_id, reserva_id, estacion_origen_id, inicio, precio_fraccion, estado)
       VALUES ($1, $2, $3, $4, $5, $6, 'en_curso') RETURNING ${COLUMNAS}`,
      [d.usuarioId, d.vehiculoId, d.reservaId, d.estacionOrigenId, d.inicio, d.precioFraccion],
    );
    return rows[0];
  },

  async enCursoDeUsuario(q: Consultable, usuarioId: number): Promise<ViajeDetallado | undefined> {
    const { rows } = await q.query<ViajeDetallado>(`SELECT ${DETALLE} WHERE vi.usuario_id = $1 AND vi.estado = 'en_curso'`, [usuarioId]);
    return rows[0];
  },

  async bloquear(q: Consultable, id: number): Promise<Viaje | undefined> {
    const { rows } = await q.query<Viaje>(`SELECT ${COLUMNAS} FROM viajes vi WHERE vi.id = $1 FOR UPDATE`, [id]);
    return rows[0];
  },

  async finalizar(q: Consultable, id: number, d: { fin: Date; estacionDestinoId: number; costo: number; fallaInformada: boolean }): Promise<void> {
    await q.query(
      `UPDATE viajes SET fin = $2, estacion_destino_id = $3, costo = $4, falla_informada = $5, estado = 'finalizado' WHERE id = $1`,
      [id, d.fin, d.estacionDestinoId, d.costo, d.fallaInformada],
    );
  },

  async detalle(q: Consultable, id: number): Promise<ViajeDetallado | undefined> {
    const { rows } = await q.query<ViajeDetallado>(`SELECT ${DETALLE} WHERE vi.id = $1`, [id]);
    return rows[0];
  },

  async contarFinalizadosDe(q: Consultable, usuarioId: number): Promise<number> {
    const { rows } = await q.query<{ n: number }>(`SELECT count(*)::int AS n FROM viajes WHERE usuario_id = $1 AND estado = 'finalizado'`, [usuarioId]);
    return rows[0].n;
  },

  async finalizadosDe(q: Consultable, usuarioId: number): Promise<ViajeDetallado[]> {
    const { rows } = await q.query<ViajeDetallado>(
      `SELECT ${DETALLE} WHERE vi.usuario_id = $1 AND vi.estado = 'finalizado' ORDER BY vi.inicio DESC LIMIT 100`,
      [usuarioId],
    );
    return rows;
  },
};

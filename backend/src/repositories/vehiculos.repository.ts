import type { Consultable } from '../db/db.js';
import type { EstadoVehiculo, TipoVehiculo } from '../domain/tipos.js';

export interface Vehiculo {
  id: number;
  codigo: string;
  tipo: TipoVehiculo;
  estado: EstadoVehiculo;
  estacionId: number | null;
}

export interface VehiculoDetallado extends Vehiculo {
  estacionNombre: string | null;
  usuarioNombre: string | null; // quien lo tiene reservado o en uso
}

const COLUMNAS = `id, codigo, tipo, estado, estacion_id AS "estacionId"`;

export const vehiculosRepo = {
  async porId(q: Consultable, id: number): Promise<Vehiculo | undefined> {
    const { rows } = await q.query<Vehiculo>(`SELECT ${COLUMNAS} FROM vehiculos WHERE id = $1`, [id]);
    return rows[0];
  },

  /** Bloquea el vehículo hasta el fin de la transacción (RN16). */
  async bloquear(q: Consultable, id: number): Promise<Vehiculo | undefined> {
    const { rows } = await q.query<Vehiculo>(`SELECT ${COLUMNAS} FROM vehiculos WHERE id = $1 FOR UPDATE`, [id]);
    return rows[0];
  },

  async disponiblesDeEstacion(q: Consultable, estacionId: number): Promise<Vehiculo[]> {
    const { rows } = await q.query<Vehiculo>(
      `SELECT ${COLUMNAS} FROM vehiculos WHERE estacion_id = $1 AND estado = 'disponible' ORDER BY tipo, codigo`,
      [estacionId],
    );
    return rows;
  },

  async listarTodos(q: Consultable): Promise<VehiculoDetallado[]> {
    const { rows } = await q.query<VehiculoDetallado>(
      `SELECT v.id, v.codigo, v.tipo, v.estado, v.estacion_id AS "estacionId", e.nombre AS "estacionNombre",
              COALESCE(ur.nombre, uv.nombre) AS "usuarioNombre"
       FROM vehiculos v
       LEFT JOIN estaciones e ON e.id = v.estacion_id
       LEFT JOIN reservas r ON r.vehiculo_id = v.id AND r.estado = 'activa'
       LEFT JOIN usuarios ur ON ur.id = r.usuario_id
       LEFT JOIN viajes vi ON vi.vehiculo_id = v.id AND vi.estado = 'en_curso'
       LEFT JOIN usuarios uv ON uv.id = vi.usuario_id
       ORDER BY v.codigo`,
    );
    return rows;
  },

  async crear(q: Consultable, d: { codigo: string; tipo: TipoVehiculo; estacionId: number }): Promise<Vehiculo> {
    const { rows } = await q.query<Vehiculo>(
      `INSERT INTO vehiculos (codigo, tipo, estado, estacion_id) VALUES ($1, $2, 'disponible', $3) RETURNING ${COLUMNAS}`,
      [d.codigo, d.tipo, d.estacionId],
    );
    return rows[0];
  },

  async cambiarEstado(q: Consultable, id: number, estado: EstadoVehiculo, estacionId: number | null): Promise<void> {
    await q.query(`UPDATE vehiculos SET estado = $2, estacion_id = $3 WHERE id = $1`, [id, estado, estacionId]);
  },
};

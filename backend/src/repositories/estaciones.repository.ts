import type { Consultable } from '../db/db.js';

export interface Estacion {
  id: number;
  nombre: string;
  direccion: string;
  capacidad: number;
  ocupados: number; // RN10: disponibles + reservados + en mantenimiento
  anclajesLibres: number; // RN11
  bicicletasDisponibles: number;
  monopatinesDisponibles: number;
  reservados: number;
  enMantenimiento: number;
}

const SELECT_CON_OCUPACION = `
  SELECT e.id, e.nombre, e.direccion, e.capacidad,
         COUNT(v.id)::int AS ocupados,
         (e.capacidad - COUNT(v.id))::int AS "anclajesLibres",
         COUNT(v.id) FILTER (WHERE v.estado = 'disponible' AND v.tipo = 'bicicleta')::int AS "bicicletasDisponibles",
         COUNT(v.id) FILTER (WHERE v.estado = 'disponible' AND v.tipo = 'monopatin')::int AS "monopatinesDisponibles",
         COUNT(v.id) FILTER (WHERE v.estado = 'reservado')::int AS reservados,
         COUNT(v.id) FILTER (WHERE v.estado = 'en_mantenimiento')::int AS "enMantenimiento"
  FROM estaciones e
  LEFT JOIN vehiculos v ON v.estacion_id = e.id`;

export const estacionesRepo = {
  async listar(q: Consultable): Promise<Estacion[]> {
    const { rows } = await q.query<Estacion>(`${SELECT_CON_OCUPACION} GROUP BY e.id ORDER BY e.id`);
    return rows;
  },

  async porId(q: Consultable, id: number): Promise<Estacion | undefined> {
    const { rows } = await q.query<Estacion>(`${SELECT_CON_OCUPACION} WHERE e.id = $1 GROUP BY e.id`, [id]);
    return rows[0];
  },

  /** Bloquea la estación (devoluciones y altas simultáneas en la misma estación, RN24). */
  async bloquear(q: Consultable, id: number): Promise<boolean> {
    const { rows } = await q.query(`SELECT id FROM estaciones WHERE id = $1 FOR UPDATE`, [id]);
    return rows.length > 0;
  },

  async conLugar(q: Consultable): Promise<Pick<Estacion, 'id' | 'nombre' | 'anclajesLibres'>[]> {
    const { rows } = await q.query<Estacion>(`${SELECT_CON_OCUPACION} GROUP BY e.id HAVING e.capacidad - COUNT(v.id) > 0 ORDER BY e.id`);
    return rows.map((e) => ({ id: e.id, nombre: e.nombre, anclajesLibres: e.anclajesLibres }));
  },

  async crear(q: Consultable, d: { nombre: string; direccion: string; capacidad: number }): Promise<number> {
    const { rows } = await q.query<{ id: number }>(
      `INSERT INTO estaciones (nombre, direccion, capacidad) VALUES ($1, $2, $3) RETURNING id`,
      [d.nombre, d.direccion, d.capacidad],
    );
    return rows[0].id;
  },

  async cambiarCapacidad(q: Consultable, id: number, capacidad: number): Promise<void> {
    await q.query(`UPDATE estaciones SET capacidad = $2 WHERE id = $1`, [id, capacidad]);
  },
};

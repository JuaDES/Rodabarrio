import type { Consultable } from '../db/db.js';
import type { Rol } from '../domain/tipos.js';

export interface Usuario {
  id: number;
  nombre: string;
  email: string;
  fechaNacimiento: string;
  rol: Rol;
}

const COLUMNAS = `id, nombre, email, to_char(fecha_nacimiento, 'YYYY-MM-DD') AS "fechaNacimiento", rol`;

export const usuariosRepo = {
  async crear(q: Consultable, d: { nombre: string; email: string; passwordHash: string; fechaNacimiento: string; rol: Rol; creadoEn: Date }): Promise<Usuario> {
    const { rows } = await q.query<Usuario>(
      `INSERT INTO usuarios (nombre, email, password_hash, fecha_nacimiento, rol, creado_en)
       VALUES ($1, $2, $3, $4, $5, $6) RETURNING ${COLUMNAS}`,
      [d.nombre, d.email, d.passwordHash, d.fechaNacimiento, d.rol, d.creadoEn],
    );
    return rows[0];
  },

  async porEmailConHash(q: Consultable, email: string): Promise<(Usuario & { passwordHash: string; sesionVersion: number }) | undefined> {
    const { rows } = await q.query<Usuario & { passwordHash: string; sesionVersion: number }>(
      `SELECT ${COLUMNAS}, password_hash AS "passwordHash", sesion_version AS "sesionVersion" FROM usuarios WHERE email = $1`,
      [email],
    );
    return rows[0];
  },

  async porId(q: Consultable, id: number): Promise<Usuario | undefined> {
    const { rows } = await q.query<Usuario>(`SELECT ${COLUMNAS} FROM usuarios WHERE id = $1`, [id]);
    return rows[0];
  },

  /** Bloquea la fila del usuario hasta el fin de la transacción (RN17, RN32). */
  async bloquear(q: Consultable, id: number): Promise<Usuario | undefined> {
    const { rows } = await q.query<Usuario>(`SELECT ${COLUMNAS} FROM usuarios WHERE id = $1 FOR UPDATE`, [id]);
    return rows[0];
  },

  /** RN37: número de versión de sesión vigente (undefined si el usuario no existe). */
  async versionDeSesion(q: Consultable, id: number): Promise<number | undefined> {
    const { rows } = await q.query<{ v: number }>('SELECT sesion_version AS v FROM usuarios WHERE id = $1', [id]);
    return rows[0]?.v;
  },

  /** RN37: invalida todos los tokens de la cuenta. */
  async cerrarSesiones(q: Consultable, id: number): Promise<void> {
    await q.query('UPDATE usuarios SET sesion_version = sesion_version + 1 WHERE id = $1', [id]);
  },

  async hayOperador(q: Consultable): Promise<boolean> {
    const { rows } = await q.query(`SELECT 1 FROM usuarios WHERE rol = 'operador' LIMIT 1`);
    return rows.length > 0;
  },
};

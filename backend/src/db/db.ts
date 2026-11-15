// Acceso a PostgreSQL detrás de una interfaz chica, para poder usar:
// - pg (Pool) contra Neon o cualquier PostgreSQL (producción y DATABASE_URL_TEST);
// - PGlite (PostgreSQL en WebAssembly) en modo local y en los tests.
import pg from 'pg';
import type { PGlite } from '@electric-sql/pglite';

export interface Consultable {
  query<T = Record<string, unknown>>(sql: string, params?: unknown[]): Promise<{ rows: T[] }>;
}

export interface Db extends Consultable {
  /** Ejecuta fn dentro de BEGIN/COMMIT; si fn lanza un error, hace ROLLBACK. */
  transaccion<T>(fn: (tx: Consultable) => Promise<T>): Promise<T>;
  /** Ejecuta un script SQL con varias sentencias (migraciones). */
  ejecutarScript(sql: string): Promise<void>;
  cerrar(): Promise<void>;
}

export function dbDesdePool(pool: pg.Pool): Db {
  return {
    query: async (sql, params) => pool.query(sql, params as unknown[]) as never,
    async transaccion(fn) {
      const cliente = await pool.connect();
      try {
        await cliente.query('BEGIN');
        const tx: Consultable = { query: async (sql, params) => cliente.query(sql, params as unknown[]) as never };
        const resultado = await fn(tx);
        await cliente.query('COMMIT');
        return resultado;
      } catch (error) {
        await cliente.query('ROLLBACK');
        throw error;
      } finally {
        cliente.release();
      }
    },
    async ejecutarScript(sql) {
      await pool.query(sql);
    },
    cerrar: () => pool.end(),
  };
}

export function crearPool(connectionString: string): pg.Pool {
  return new pg.Pool({ connectionString, max: 5 });
}

/**
 * PGlite tiene una sola conexión: un candado hace que las transacciones se
 * ejecuten de a una, igual que si cada una bloqueara las filas que usa.
 */
export function dbDesdePglite(lite: PGlite): Db {
  let cola: Promise<unknown> = Promise.resolve();
  function enFila<T>(tarea: () => Promise<T>): Promise<T> {
    const resultado = cola.then(tarea, tarea);
    cola = resultado.catch(() => undefined);
    return resultado;
  }
  const consultar = async (sql: string, params?: unknown[]) => lite.query(sql, params as unknown[]) as never;

  return {
    query: (sql, params) => enFila(() => consultar(sql, params)),
    transaccion: (fn) =>
      enFila(async () => {
        await lite.exec('BEGIN');
        try {
          const resultado = await fn({ query: consultar });
          await lite.exec('COMMIT');
          return resultado;
        } catch (error) {
          await lite.exec('ROLLBACK');
          throw error;
        }
      }),
    ejecutarScript: (sql) => enFila(async () => { await lite.exec(sql); }),
    cerrar: () => lite.close(),
  };
}

import { readdirSync, readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import type { Db } from './db.js';

export const CARPETA_MIGRACIONES = fileURLToPath(new URL('../../migrations', import.meta.url));

/** Aplica, en orden, las migraciones SQL que todavía no se aplicaron. Devuelve sus nombres. */
export async function migrar(db: Db, carpeta = CARPETA_MIGRACIONES): Promise<string[]> {
  await db.query(`CREATE TABLE IF NOT EXISTS schema_migrations (
    nombre text PRIMARY KEY,
    aplicada_en timestamptz NOT NULL DEFAULT now()
  )`);
  const aplicadas = new Set((await db.query<{ nombre: string }>('SELECT nombre FROM schema_migrations')).rows.map((r) => r.nombre));
  const pendientes = readdirSync(carpeta).filter((f) => f.endsWith('.sql') && !aplicadas.has(f)).sort();

  for (const archivo of pendientes) {
    const sql = readFileSync(`${carpeta}/${archivo}`, 'utf8');
    await db.ejecutarScript(`BEGIN;\n${sql}\nINSERT INTO schema_migrations (nombre) VALUES ('${archivo}');\nCOMMIT;`);
  }
  return pendientes;
}

import { mkdirSync } from 'node:fs';
import { PGlite } from '@electric-sql/pglite';
import { crearPool, dbDesdePglite, dbDesdePool, type Db } from './db.js';

/**
 * Con DATABASE_URL (Neon u otro PostgreSQL) usa pg.
 * Sin DATABASE_URL usa PGlite guardado en backend/data: sirve para probar la app
 * en la computadora sin instalar PostgreSQL ni crear una base en la nube.
 */
export async function conectar(databaseUrl: string | undefined): Promise<Db> {
  if (databaseUrl) return dbDesdePool(crearPool(databaseUrl));
  console.warn('[db] DATABASE_URL vacío: se usa la base local de prueba en backend/data (PGlite).');
  mkdirSync('./data', { recursive: true });
  const lite = await PGlite.create('./data/pglite');
  return dbDesdePglite(lite);
}

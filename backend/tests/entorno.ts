import { PGlite } from '@electric-sql/pglite';
import request from 'supertest';
import { crearApp } from '../src/app.js';
import { crearPool, dbDesdePglite, dbDesdePool, type Db } from '../src/db/db.js';
import { migrar } from '../src/db/migrar.js';
import { RelojDePrueba } from '../src/domain/reloj.js';
import { asegurarOperadorInicial } from '../src/services/auth.service.js';
import type { Contexto } from '../src/services/contexto.js';

// Lunes 16/11/2026 a las 10:00 de Argentina (13:00 UTC).
export const LUNES_10 = '2026-11-16T13:00:00Z';
export const OPERADOR = { email: 'operador@rodabarrio.test', password: 'operador-de-prueba' };

/**
 * Base de prueba: si existe DATABASE_URL_TEST (por ejemplo, una base de Neon solo para
 * tests) se usa esa, borrando y recreando el esquema; si no, PostgreSQL en memoria con PGlite.
 */
async function baseDePrueba(): Promise<Db> {
  const url = process.env.DATABASE_URL_TEST?.trim();
  if (url) {
    const db = dbDesdePool(crearPool(url));
    await db.ejecutarScript('DROP SCHEMA IF EXISTS public CASCADE; CREATE SCHEMA public;');
    return db;
  }
  return dbDesdePglite(await PGlite.create());
}

export async function crearEntorno(inicio = LUNES_10) {
  const db = await baseDePrueba();
  await migrar(db);
  const reloj = new RelojDePrueba(inicio);
  const ctx: Contexto = { db, reloj, jwtSecret: 'clave-solo-para-tests', bcryptRounds: 4 };
  await asegurarOperadorInicial(ctx, OPERADOR);
  // Un proxy de confianza, como en Render: los tests pueden simular conexiones distintas con X-Forwarded-For (RN36).
  const app = crearApp(ctx, ['http://localhost:5173'], 1);
  const api = () => request(app);
  let contador = 0;

  return {
    db,
    reloj,
    ctx,
    app,
    api,
    /** Registra un vecino por la API y devuelve su id y su token. */
    async vecino(fechaNacimiento = '2000-05-10', nombre?: string) {
      contador += 1;
      // Cada vecino de prueba llega desde una conexión distinta, para no chocar con el límite de RN36.
      const res = await api().post('/api/auth/registro').set('X-Forwarded-For', `10.0.${Math.floor(contador / 250)}.${(contador % 250) + 1}`).send({
        nombre: nombre ?? `Vecino ${contador}`,
        email: `vecino${contador}@rodabarrio.test`,
        password: 'clave-segura-1',
        fechaNacimiento,
      });
      if (res.status !== 201) throw new Error(`No se pudo registrar: ${JSON.stringify(res.body)}`);
      return { id: res.body.usuario.id as number, token: res.body.token as string, auth: { Authorization: `Bearer ${res.body.token}` } };
    },
    async operador() {
      const res = await api().post('/api/auth/entrada').send(OPERADOR);
      return { id: res.body.usuario.id as number, auth: { Authorization: `Bearer ${res.body.token}` } };
    },
    async idVehiculo(codigo: string): Promise<number> {
      const { rows } = await db.query<{ id: number }>('SELECT id FROM vehiculos WHERE codigo = $1', [codigo]);
      return rows[0].id;
    },
    async idEstacion(nombre: string): Promise<number> {
      const { rows } = await db.query<{ id: number }>('SELECT id FROM estaciones WHERE nombre = $1', [nombre]);
      return rows[0].id;
    },
    async estadoVehiculo(codigo: string): Promise<{ estado: string; estacion: string | null }> {
      const { rows } = await db.query<{ estado: string; estacion: string | null }>(
        'SELECT v.estado, e.nombre AS estacion FROM vehiculos v LEFT JOIN estaciones e ON e.id = v.estacion_id WHERE v.codigo = $1',
        [codigo],
      );
      return rows[0];
    },
    cerrar: () => db.cerrar(),
  };
}

export type Entorno = Awaited<ReturnType<typeof crearEntorno>>;

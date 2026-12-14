import request from 'supertest';
import { describe, expect, it } from 'vitest';
import { crearApp } from '../src/app.js';
import { leerConfig } from '../src/config.js';
import { crearEntorno } from './entorno.js';

/**
 * H19 — En Render, entre internet y la API hay tres intermediarios (comprobado el 14/12/2026 con una ruta
 * de diagnóstico): Cloudflare, un balanceador de Render y un proxy dentro del mismo servidor. Cada uno agrega
 * una dirección al final de X-Forwarded-For sin borrar lo que mandó el cliente:
 *   X-Forwarded-For: <lo que invente el cliente>, <dirección real>, <Cloudflare, cambia>, <balanceador, cambia>
 * y la API recibe el pedido desde el proxy interno (::1). Acá el proxy interno es supertest.
 */
const PRODUCCION = { NODE_ENV: 'production', JWT_SECRET: 'clave', DATABASE_URL: 'postgresql://servidor/base' };

describe('H19 — Límite de cuentas nuevas (RN36) detrás de los intermediarios de Render', () => {
  const pedidoDesde = (app: ReturnType<typeof crearApp>, real: string, i: number, inventada?: string) =>
    request(app)
      .post('/api/auth/registro')
      .set('X-Forwarded-For', `${inventada ? `${inventada}, ` : ''}${real}, 104.22.72.${i}, 10.24.${i}.248`)
      .send({ nombre: 'Vecino Render', email: 'render@rodabarrio.test', password: 'clave-segura-1', fechaNacimiento: '2000-01-01' });

  it('en producción, sin TRUST_PROXY, la API confía en los tres intermediarios de Render', () => {
    expect(leerConfig(PRODUCCION).proxiesDeConfianza).toBe(3);
    expect(leerConfig({ ...PRODUCCION, TRUST_PROXY: '1' }).proxiesDeConfianza).toBe(1);
    expect(leerConfig({}).proxiesDeConfianza).toBe(0);
  });

  it('con la configuración de producción, el intento 21 desde la misma conexión espera, aunque Cloudflare y Render cambien en cada pedido', async () => {
    const e = await crearEntorno();
    const app = crearApp(e.ctx, ['http://localhost:5173'], leerConfig(PRODUCCION).proxiesDeConfianza);
    expect((await pedidoDesde(app, '186.22.0.1', 1)).status).toBe(201);
    for (let i = 2; i <= 20; i++) expect((await pedidoDesde(app, '186.22.0.1', i)).status).toBe(409);
    const bloqueada = await pedidoDesde(app, '186.22.0.1', 21);
    expect(bloqueada.status).toBe(429);
    expect(bloqueada.body.error.codigo).toBe('DEMASIADOS_REGISTROS');
    // Otra conexión real sigue pudiendo.
    expect((await pedidoDesde(app, '186.22.0.2', 22)).status).toBe(409);
  });

  it('inventar una dirección distinta en cada intento no saltea el límite', async () => {
    const e = await crearEntorno();
    const app = crearApp(e.ctx, ['http://localhost:5173'], leerConfig(PRODUCCION).proxiesDeConfianza);
    for (let i = 1; i <= 20; i++) expect((await pedidoDesde(app, '186.22.0.3', i, `203.0.113.${i}`)).status).not.toBe(429);
    expect((await pedidoDesde(app, '186.22.0.3', 21, '203.0.113.21')).status).toBe(429);
  });
});

import bcrypt from 'bcryptjs';
import { afterAll, beforeAll, describe, expect, it, vi } from 'vitest';
import { crearEntorno, type Entorno } from './entorno.js';
import { asegurarOperadorInicial } from '../src/services/auth.service.js';

// Mejoras de seguridad encontradas al intentar romper la aplicación (docs/mejoras.md).
let e: Entorno;
beforeAll(async () => { e = await crearEntorno(); });
afterAll(async () => { await e.cerrar(); });

let n = 0;
async function cuenta(password = 'clave-correcta-1') {
  n += 1;
  const email = `seguridad${n}@rodabarrio.test`;
  // Cada cuenta llega desde una conexión distinta, para no chocar con el límite de RN36.
  const res = await e.api().post('/api/auth/registro').set('X-Forwarded-For', `198.51.100.${n}`).send({ nombre: `Vecino ${n}`, email, password, fechaNacimiento: '2000-01-01' });
  expect(res.status).toBe(201);
  return { email, password };
}
const entrar = (email: string, password: string) => e.api().post('/api/auth/entrada').send({ email, password });

describe('H01 — Límite de intentos de ingreso (RN35)', () => {
  it('después de 5 contraseñas equivocadas el email queda bloqueado 15 minutos, aunque después pongan la correcta', async () => {
    const c = await cuenta();
    for (let i = 0; i < 5; i++) expect((await entrar(c.email, `equivocada-${i}`)).status).toBe(401);
    const bloqueado = await entrar(c.email, c.password);
    expect(bloqueado.status).toBe(429);
    expect(bloqueado.body.error.codigo).toBe('DEMASIADOS_INTENTOS');
    expect(bloqueado.body.error.mensaje).toMatch(/15 minutos/);

    e.reloj.avanzarMinutos(15);
    expect((await entrar(c.email, c.password)).status).toBe(200);
  });

  it('un ingreso correcto reinicia la cuenta de intentos', async () => {
    const c = await cuenta();
    for (let i = 0; i < 4; i++) await entrar(c.email, `equivocada-${i}`);
    expect((await entrar(c.email, c.password)).status).toBe(200);
    for (let i = 0; i < 4; i++) expect((await entrar(c.email, `otra-${i}`)).status).toBe(401);
    expect((await entrar(c.email, c.password)).status).toBe(200);
  });

  it('los intentos fallidos de hace más de 15 minutos no cuentan', async () => {
    const c = await cuenta();
    for (let i = 0; i < 4; i++) await entrar(c.email, `vieja-${i}`);
    e.reloj.avanzarMinutos(16);
    await entrar(c.email, 'nueva-equivocada');
    expect((await entrar(c.email, c.password)).status).toBe(200);
  });

  it('el bloqueo de una cuenta no afecta a las demás', async () => {
    const atacada = await cuenta();
    const otra = await cuenta();
    for (let i = 0; i < 5; i++) await entrar(atacada.email, `equivocada-${i}`);
    expect((await entrar(atacada.email, atacada.password)).status).toBe(429);
    expect((await entrar(otra.email, otra.password)).status).toBe(200);
  });

  it('también se bloquean los intentos contra un email que no existe, con la misma respuesta', async () => {
    for (let i = 0; i < 5; i++) expect((await entrar('nadie@rodabarrio.test', `x-${i}`)).status).toBe(401);
    expect((await entrar('nadie@rodabarrio.test', 'x')).status).toBe(429);
  });
});

describe('H03 — Contraseñas de más de 72 bytes (RN01)', () => {
  // bcrypt solo usa los primeros 72 bytes. La ñ y las letras con tilde ocupan 2 bytes cada una.
  const registrar = (email: string, password: string) =>
    e.api().post('/api/auth/registro').send({ nombre: 'Vecina Larga', email, password, fechaNacimiento: '2000-01-01' });

  it('rechaza en el registro una contraseña de más de 72 bytes, aunque tenga menos de 72 caracteres', async () => {
    const password = 'ñ'.repeat(36) + 'AAAA'; // 40 caracteres, 76 bytes
    const res = await registrar('larga1@rodabarrio.test', password);
    expect(res.status).toBe(400);
    expect(res.body.error.detalle.errores.password).toMatch(/demasiado larga/);
  });

  it('acepta justo 72 bytes, con letras comunes o con ñ', async () => {
    expect((await registrar('larga2@rodabarrio.test', 'a'.repeat(72))).status).toBe(201);
    expect((await registrar('larga3@rodabarrio.test', 'ñ'.repeat(36))).status).toBe(201);
    expect((await entrar('larga3@rodabarrio.test', 'ñ'.repeat(36))).status).toBe(200);
  });

  it('una contraseña más larga que empieza igual que la verdadera no deja entrar', async () => {
    await registrar('larga4@rodabarrio.test', 'b'.repeat(72));
    const res = await entrar('larga4@rodabarrio.test', 'b'.repeat(72) + 'otra-cosa');
    expect(res.status).toBe(401);
    expect(res.body.error.codigo).toBe('CREDENCIALES_INVALIDAS');
  });

  it('el operador inicial no se crea con una contraseña de más de 72 bytes', async () => {
    await e.db.query(`DELETE FROM usuarios WHERE rol = 'operador'`);
    await expect(asegurarOperadorInicial(e.ctx, { email: 'operador2@rodabarrio.test', password: 'ñ'.repeat(40) })).rejects.toThrow(/72/);
    expect(await asegurarOperadorInicial(e.ctx, { email: 'operador2@rodabarrio.test', password: 'operador-corto-1' })).toBe(true);
  });
});

describe('H05 — Cabeceras de seguridad de la API', () => {
  const esperadas = {
    'x-content-type-options': 'nosniff',
    'x-frame-options': 'DENY',
    'referrer-policy': 'no-referrer',
    'content-security-policy': "default-src 'none'; frame-ancestors 'none'",
    'cache-control': 'no-store',
  };

  it('las manda en una respuesta normal, en una ruta inexistente y en un error', async () => {
    const respuestas = [
      await e.api().get('/api/salud'),
      await e.api().get('/api/no-existe'),
      await e.api().post('/api/auth/entrada').set('Content-Type', 'application/json').send('{roto'),
    ];
    expect(respuestas.map((r) => r.status)).toEqual([200, 404, 400]);
    for (const r of respuestas) {
      expect(r.headers).toMatchObject(esperadas);
      expect(r.headers['x-powered-by']).toBeUndefined();
    }
  });
});

describe('H06 — Límite de cuentas nuevas por conexión (RN36)', () => {
  const registrarDesde = (ip: string, email: string) =>
    e.api().post('/api/auth/registro').set('X-Forwarded-For', ip).send({ nombre: 'Vecino Masivo', email, password: 'clave-segura-1', fechaNacimiento: '2000-01-01' });

  it('desde una misma conexión se crean hasta 20 cuentas por hora; la siguiente espera, y otra conexión sigue pudiendo', async () => {
    for (let i = 1; i <= 20; i++) expect((await registrarDesde('203.0.113.7', `masivo${i}@rodabarrio.test`)).status).toBe(201);
    const bloqueada = await registrarDesde('203.0.113.7', 'masivo21@rodabarrio.test');
    expect(bloqueada.status).toBe(429);
    expect(bloqueada.body.error.codigo).toBe('DEMASIADOS_REGISTROS');
    expect(bloqueada.body.error.mensaje).toContain('60 minutos');
    expect((await registrarDesde('203.0.113.8', 'otra-conexion@rodabarrio.test')).status).toBe(201);
    e.reloj.avanzarMinutos(60);
    expect((await registrarDesde('203.0.113.7', 'masivo22@rodabarrio.test')).status).toBe(201);
  });

  it('los intentos con un email que ya tiene cuenta también cuentan (así no se pueden probar emails sin límite)', async () => {
    await registrarDesde('203.0.113.9', 'repetido@rodabarrio.test');
    for (let i = 1; i <= 19; i++) expect((await registrarDesde('203.0.113.9', 'repetido@rodabarrio.test')).status).toBe(409);
    expect((await registrarDesde('203.0.113.9', 'nuevo-tras-repetidos@rodabarrio.test')).status).toBe(429);
  });

  it('los datos inválidos no cuentan', async () => {
    for (let i = 1; i <= 25; i++) {
      const res = await e.api().post('/api/auth/registro').set('X-Forwarded-For', '203.0.113.10').send({ nombre: '', email: 'mal', password: '1', fechaNacimiento: 'x' });
      expect(res.status).toBe(400);
    }
    expect((await registrarDesde('203.0.113.10', 'valido-tras-errores@rodabarrio.test')).status).toBe(201);
  });
});

describe('H07 — El tiempo de respuesta no revela qué emails tienen cuenta', () => {
  it('compara la contraseña con bcrypt una vez, exista o no el email', async () => {
    const c = await cuenta();
    const comparar = vi.spyOn(bcrypt, 'compare');
    try {
      await entrar('no-existe-h07@rodabarrio.test', 'cualquier-clave-1');
      expect(comparar).toHaveBeenCalledTimes(1);
      await entrar(c.email, 'equivocada-h07');
      expect(comparar).toHaveBeenCalledTimes(2);
      await entrar(c.email, 'ñ'.repeat(40)); // más de 72 bytes: tampoco se nota por el tiempo
      expect(comparar).toHaveBeenCalledTimes(3);
    } finally {
      comparar.mockRestore();
    }
  });
});

describe('H08 — "Salir" cierra la sesión en el servidor (RN37)', () => {
  const conToken = (token: string) => ({ Authorization: `Bearer ${token}` });

  it('después de salir, el token que se usaba deja de servir', async () => {
    const c = await cuenta();
    const { token } = (await entrar(c.email, c.password)).body;
    expect((await e.api().get('/api/yo').set(conToken(token))).status).toBe(200);
    expect((await e.api().post('/api/auth/salida').set(conToken(token))).status).toBe(204);
    const despues = await e.api().get('/api/yo').set(conToken(token));
    expect(despues.status).toBe(401);
    expect(despues.body.error.codigo).toBe('SIN_SESION');
  });

  it('salir cierra la sesión en todos los dispositivos de esa cuenta, y se puede volver a entrar', async () => {
    const c = await cuenta();
    const celular = (await entrar(c.email, c.password)).body.token;
    const compu = (await entrar(c.email, c.password)).body.token;
    await e.api().post('/api/auth/salida').set(conToken(celular));
    expect((await e.api().get('/api/yo').set(conToken(compu))).status).toBe(401);
    const nuevo = (await entrar(c.email, c.password)).body.token;
    expect((await e.api().get('/api/yo').set(conToken(nuevo))).status).toBe(200);
  });

  it('salir de una cuenta no afecta a otra', async () => {
    const a = await cuenta();
    const b = await cuenta();
    const tokenA = (await entrar(a.email, a.password)).body.token;
    const tokenB = (await entrar(b.email, b.password)).body.token;
    await e.api().post('/api/auth/salida').set(conToken(tokenA));
    expect((await e.api().get('/api/yo').set(conToken(tokenB))).status).toBe(200);
  });

  it('salir sin sesión da 401', async () => {
    expect((await e.api().post('/api/auth/salida')).status).toBe(401);
  });
});

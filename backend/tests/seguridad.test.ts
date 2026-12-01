import { afterAll, beforeAll, describe, expect, it } from 'vitest';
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
  const res = await e.api().post('/api/auth/registro').send({ nombre: `Vecino ${n}`, email, password, fechaNacimiento: '2000-01-01' });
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

import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { crearEntorno, type Entorno } from './entorno.js';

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

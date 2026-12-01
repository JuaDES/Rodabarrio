import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { crearEntorno, type Entorno } from './entorno.js';

let e: Entorno;
beforeAll(async () => { e = await crearEntorno(); }); // hoy: 16/11/2026
afterAll(async () => { await e.cerrar(); });

const datos = (cambios: Record<string, unknown> = {}) => ({
  nombre: 'Lucía Pérez', email: 'lucia@rodabarrio.test', password: 'clave-segura-1', fechaNacimiento: '2011-03-02', ...cambios,
});

describe('T07 — Registro (HU01)', () => {
  it('RN01: con 15 años se registra como vecino y la respuesta no incluye la contraseña', async () => {
    const res = await e.api().post('/api/auth/registro').send(datos());
    expect(res.status).toBe(201);
    expect(res.body.usuario).toMatchObject({ nombre: 'Lucía Pérez', email: 'lucia@rodabarrio.test', rol: 'vecino', fechaNacimiento: '2011-03-02' });
    expect(res.body.token).toBeTypeOf('string');
    expect(JSON.stringify(res.body)).not.toMatch(/clave-segura|password/i);
  });

  it('RN01: con 13 años se rechaza; el día que cumple 14 se acepta', async () => {
    const trece = await e.api().post('/api/auth/registro').send(datos({ email: 'a@rodabarrio.test', fechaNacimiento: '2012-11-17' }));
    expect(trece.status).toBe(400);
    expect(trece.body.error.codigo).toBe('EDAD_MINIMA');
    const catorce = await e.api().post('/api/auth/registro').send(datos({ email: 'b@rodabarrio.test', fechaNacimiento: '2012-11-16' }));
    expect(catorce.status).toBe(201);
  });

  it('RN01: email repetido (sin importar mayúsculas) da 409', async () => {
    const res = await e.api().post('/api/auth/registro').send(datos({ email: 'LUCIA@rodabarrio.test' }));
    expect(res.status).toBe(409);
    expect(res.body.error.codigo).toBe('EMAIL_REGISTRADO');
  });

  it('RN01: contraseña de 7 caracteres, email inválido y fecha imposible dan 400 con un error por campo', async () => {
    const res = await e.api().post('/api/auth/registro').send(datos({ email: 'no-es-email', password: '1234567', fechaNacimiento: '2010-02-30', nombre: '' }));
    expect(res.status).toBe(400);
    expect(Object.keys(res.body.error.detalle.errores).sort()).toEqual(['email', 'fechaNacimiento', 'nombre', 'password']);
  });
});

describe('T07 — Entrada (HU02)', () => {
  it('RN04: con email y contraseña correctos entra y recibe su rol', async () => {
    const res = await e.api().post('/api/auth/entrada').send({ email: 'lucia@rodabarrio.test', password: 'clave-segura-1' });
    expect(res.status).toBe(200);
    expect(res.body.usuario.rol).toBe('vecino');
  });

  it('RN05: contraseña mal o email inexistente dan el mismo mensaje', async () => {
    const mal = await e.api().post('/api/auth/entrada').send({ email: 'lucia@rodabarrio.test', password: 'otra-clave' });
    const noExiste = await e.api().post('/api/auth/entrada').send({ email: 'nadie@rodabarrio.test', password: 'otra-clave' });
    expect(mal.status).toBe(401);
    expect(noExiste.status).toBe(401);
    expect(mal.body.error.mensaje).toBe(noExiste.body.error.mensaje);
  });

  it('RN05: la contraseña se guarda con hash', async () => {
    const { rows } = await e.db.query<{ password_hash: string }>(`SELECT password_hash FROM usuarios WHERE email = 'lucia@rodabarrio.test'`);
    expect(rows[0].password_hash).not.toContain('clave-segura-1');
    expect(rows[0].password_hash).toMatch(/^\$2[aby]\$/);
  });
});

describe('T08 — Sesión y roles', () => {
  it('RN04: sin token o con token inválido da 401', async () => {
    expect((await e.api().get('/api/yo')).status).toBe(401);
    expect((await e.api().get('/api/yo').set('Authorization', 'Bearer inventado')).status).toBe(401);
  });

  it('RN04: un vecino en una ruta de operador da 403, y un operador no puede reservar', async () => {
    const vecino = await e.vecino();
    const operador = await e.operador();
    expect((await e.api().get('/api/operador/estado').set(vecino.auth)).status).toBe(403);
    expect((await e.api().post('/api/reservas').set(operador.auth).send({ vehiculoId: 1 })).status).toBe(403);
  });

  it('JSON mal formado da 400 sin detalles internos', async () => {
    const res = await e.api().post('/api/auth/entrada').set('Content-Type', 'application/json').send('{roto');
    expect(res.status).toBe(400);
    expect(res.body.error.codigo).toBe('JSON_INVALIDO');
  });
});

describe('H11 — Fecha de nacimiento posible (RN01)', () => {
  // Hoy en los tests: 16/11/2026. Edad máxima: 120 años.
  const registrar = (email: string, fechaNacimiento: string) => e.api().post('/api/auth/registro').send(datos({ email, fechaNacimiento }));

  it('rechaza una fecha de nacimiento de 1800, con el error en el campo', async () => {
    const res = await registrar('h11-1800@rodabarrio.test', '1800-01-01');
    expect(res.status).toBe(400);
    expect(res.body.error.detalle.errores.fechaNacimiento).toMatch(/120 años/);
  });

  it('acepta a alguien de 120 años y rechaza a alguien de 121', async () => {
    expect((await registrar('h11-120@rodabarrio.test', '1906-11-16')).status).toBe(201);
    expect((await registrar('h11-121@rodabarrio.test', '1905-11-16')).status).toBe(400);
  });
});

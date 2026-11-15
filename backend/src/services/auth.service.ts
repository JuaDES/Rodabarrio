import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { EDAD_MINIMA_REGISTRO, edadEn } from '../domain/edad.js';
import { ErrorNegocio, conflicto } from '../domain/errores.js';
import { horaLocal } from '../domain/horario.js';
import type { Rol } from '../domain/tipos.js';
import { Validador } from '../domain/validaciones.js';
import { usuariosRepo, type Usuario } from '../repositories/usuarios.repository.js';
import { esViolacionUnica, type Contexto } from './contexto.js';

export interface Sesion {
  usuario: Usuario;
  token: string;
}

export function firmarToken(ctx: Contexto, usuario: Pick<Usuario, 'id' | 'rol'>): string {
  return jwt.sign({ sub: String(usuario.id), rol: usuario.rol }, ctx.jwtSecret, { expiresIn: '8h' });
}

export function leerToken(ctx: Contexto, token: string): { id: number; rol: Rol } | undefined {
  try {
    const datos = jwt.verify(token, ctx.jwtSecret) as { sub: string; rol: Rol };
    return { id: Number(datos.sub), rol: datos.rol };
  } catch {
    return undefined;
  }
}

/** HU01 — RN01, RN05 */
export async function registrar(ctx: Contexto, cuerpo: Record<string, unknown>): Promise<Sesion> {
  const v = new Validador(cuerpo);
  const nombre = v.texto('nombre', 1, 60, 'El nombre');
  const email = v.email();
  const password = typeof cuerpo.password === 'string' ? cuerpo.password : '';
  if (password.length < 8 || password.length > 72) v.error('password', 'La contraseña tiene que tener entre 8 y 72 caracteres.');
  const fechaNacimiento = v.fecha('fechaNacimiento');
  v.verificar();

  const hoy = horaLocal(ctx.reloj.ahora()).fecha;
  if (fechaNacimiento > hoy) throw new ErrorNegocio(400, 'DATOS_INVALIDOS', 'Revisá los datos ingresados.', { errores: { fechaNacimiento: 'La fecha de nacimiento no puede ser futura.' } });
  if (edadEn(fechaNacimiento, hoy) < EDAD_MINIMA_REGISTRO) {
    throw new ErrorNegocio(400, 'EDAD_MINIMA', `Para registrarte tenés que tener al menos ${EDAD_MINIMA_REGISTRO} años.`);
  }

  const passwordHash = await bcrypt.hash(password, ctx.bcryptRounds);
  try {
    const usuario = await usuariosRepo.crear(ctx.db, { nombre, email, passwordHash, fechaNacimiento, rol: 'vecino', creadoEn: ctx.reloj.ahora() });
    return { usuario, token: firmarToken(ctx, usuario) };
  } catch (error) {
    if (esViolacionUnica(error)) throw conflicto('EMAIL_REGISTRADO', 'Ya existe una cuenta con ese email.');
    throw error;
  }
}

/** HU02 — RN04, RN05: el mensaje no dice cuál de los dos datos estaba mal. */
export async function entrar(ctx: Contexto, cuerpo: Record<string, unknown>): Promise<Sesion> {
  const email = typeof cuerpo.email === 'string' ? cuerpo.email.trim().toLowerCase() : '';
  const password = typeof cuerpo.password === 'string' ? cuerpo.password : '';
  if (!email || !password) throw new ErrorNegocio(400, 'DATOS_INVALIDOS', 'Ingresá tu email y tu contraseña.');

  const encontrado = await usuariosRepo.porEmailConHash(ctx.db, email);
  const correcta = encontrado ? await bcrypt.compare(password, encontrado.passwordHash) : false;
  if (!encontrado || !correcta) throw new ErrorNegocio(401, 'CREDENCIALES_INVALIDAS', 'Email o contraseña incorrectos.');

  const { passwordHash: _omitido, ...usuario } = encontrado;
  return { usuario, token: firmarToken(ctx, usuario) };
}

/** RN03: crea el operador inicial si todavía no existe ninguno. */
export async function asegurarOperadorInicial(ctx: Contexto, datos: { email: string; password: string } | undefined): Promise<boolean> {
  if (await usuariosRepo.hayOperador(ctx.db)) return false;
  if (!datos) {
    console.warn('[inicio] No hay operador y faltan INITIAL_OPERADOR_EMAIL / INITIAL_OPERADOR_PASSWORD.');
    return false;
  }
  const passwordHash = await bcrypt.hash(datos.password, ctx.bcryptRounds);
  await usuariosRepo.crear(ctx.db, {
    nombre: 'Operador',
    email: datos.email.trim().toLowerCase(),
    passwordHash,
    fechaNacimiento: '1990-01-01',
    rol: 'operador',
    creadoEn: ctx.reloj.ahora(),
  });
  return true;
}

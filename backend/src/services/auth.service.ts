import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { EDAD_MAXIMA_REGISTRO, EDAD_MINIMA_REGISTRO, edadEn } from '../domain/edad.js';
import { ErrorNegocio, conflicto } from '../domain/errores.js';
import { horaLocal } from '../domain/horario.js';
import { LimitadorDeIntentos, minutosHasta } from '../domain/limitador.js';
import {
  BLOQUEO_INGRESO_MINUTOS,
  INTENTOS_INGRESO_MAXIMOS,
  PASSWORD_MAXIMO_BYTES,
  PASSWORD_MINIMO_CARACTERES,
  REGISTROS_POR_CONEXION,
  VENTANA_INTENTOS_MINUTOS,
  VENTANA_REGISTROS_MINUTOS,
  passwordDemasiadoLarga,
  type Rol,
} from '../domain/tipos.js';
import { Validador } from '../domain/validaciones.js';
import { usuariosRepo, type Usuario } from '../repositories/usuarios.repository.js';
import { esViolacionUnica, type Contexto } from './contexto.js';

// Limitadores por instancia de la aplicación (en los tests, uno por entorno):
// ingreso cuenta contraseñas equivocadas por email (RN35); registro cuenta cuentas nuevas por conexión (RN36).
const limitadores = new WeakMap<Contexto, { ingreso: LimitadorDeIntentos; registro: LimitadorDeIntentos }>();
function limitadoresDe(ctx: Contexto) {
  let l = limitadores.get(ctx);
  if (!l) {
    l = {
      ingreso: new LimitadorDeIntentos(INTENTOS_INGRESO_MAXIMOS, VENTANA_INTENTOS_MINUTOS, BLOQUEO_INGRESO_MINUTOS),
      registro: new LimitadorDeIntentos(REGISTROS_POR_CONEXION, VENTANA_REGISTROS_MINUTOS, VENTANA_REGISTROS_MINUTOS),
    };
    limitadores.set(ctx, l);
  }
  return l;
}

// H07: cuando no hay contraseña para comparar (el email no existe o la contraseña pasa de 72 bytes)
// se compara igual contra un hash de relleno, para que la respuesta tarde lo mismo en todos los casos.
const hashesDeRelleno = new Map<number, Promise<string>>();
function hashDeRelleno(rondas: number): Promise<string> {
  let h = hashesDeRelleno.get(rondas);
  if (!h) {
    h = bcrypt.hash('relleno-para-igualar-tiempos', rondas);
    hashesDeRelleno.set(rondas, h);
  }
  return h;
}

export interface Sesion {
  usuario: Usuario;
  token: string;
}

/** RN04. "ver" es la versión de sesión del usuario (RN37): si sale, los tokens con la versión vieja dejan de servir. */
export function firmarToken(ctx: Contexto, usuario: Pick<Usuario, 'id' | 'rol'>, version = 0): string {
  return jwt.sign({ sub: String(usuario.id), rol: usuario.rol, ver: version }, ctx.jwtSecret, { expiresIn: '8h' });
}

export function leerToken(ctx: Contexto, token: string): { id: number; rol: Rol; version: number } | undefined {
  try {
    const datos = jwt.verify(token, ctx.jwtSecret) as { sub: string; rol: Rol; ver?: unknown };
    // Los tokens creados antes de RN37 no tienen versión: valen como versión 0 (vencen solos en 8 horas).
    return { id: Number(datos.sub), rol: datos.rol, version: typeof datos.ver === 'number' ? datos.ver : 0 };
  } catch {
    return undefined;
  }
}

/** HU02 — RN37: "Salir" cierra la sesión en el servidor, en todos los dispositivos de la cuenta. */
export async function salir(ctx: Contexto, usuarioId: number): Promise<void> {
  await usuariosRepo.cerrarSesiones(ctx.db, usuarioId);
}

/** HU01 — RN01, RN05, RN36. `conexion` es la dirección de red de quien pide. */
export async function registrar(ctx: Contexto, cuerpo: Record<string, unknown>, conexion = ''): Promise<Sesion> {
  const v = new Validador(cuerpo);
  const nombre = v.texto('nombre', 1, 60, 'El nombre');
  const email = v.email();
  const password = typeof cuerpo.password === 'string' ? cuerpo.password : '';
  if (password.length < PASSWORD_MINIMO_CARACTERES) {
    v.error('password', `La contraseña tiene que tener entre ${PASSWORD_MINIMO_CARACTERES} y ${PASSWORD_MAXIMO_BYTES} caracteres.`);
  } else if (passwordDemasiadoLarga(password)) {
    // H03: se cuentan bytes, porque bcrypt ignora todo lo que pasa de 72 bytes.
    v.error('password', `La contraseña es demasiado larga: puede tener hasta ${PASSWORD_MAXIMO_BYTES} caracteres comunes (las letras con tilde, la ñ y los emojis ocupan 2 o más).`);
  }
  const fechaNacimiento = v.fecha('fechaNacimiento');
  v.verificar();

  const hoy = horaLocal(ctx.reloj.ahora()).fecha;
  if (fechaNacimiento > hoy) throw new ErrorNegocio(400, 'DATOS_INVALIDOS', 'Revisá los datos ingresados.', { errores: { fechaNacimiento: 'La fecha de nacimiento no puede ser futura.' } });
  if (edadEn(fechaNacimiento, hoy) > EDAD_MAXIMA_REGISTRO) {
    throw new ErrorNegocio(400, 'DATOS_INVALIDOS', 'Revisá los datos ingresados.', {
      errores: { fechaNacimiento: `Revisá la fecha de nacimiento: no puede ser de hace más de ${EDAD_MAXIMA_REGISTRO} años.` },
    });
  }
  if (edadEn(fechaNacimiento, hoy) < EDAD_MINIMA_REGISTRO) {
    throw new ErrorNegocio(400, 'EDAD_MINIMA', `Para registrarte tenés que tener al menos ${EDAD_MINIMA_REGISTRO} años.`);
  }

  // RN36: desde una misma conexión, hasta 20 intentos de crear cuenta por hora (cuentan los que
  // crean la cuenta y los que chocan con un email ya registrado; los datos inválidos no cuentan).
  const { registro } = limitadoresDe(ctx);
  const ahora = ctx.reloj.ahora();
  const bloqueo = registro.bloqueadoHasta(conexion, ahora);
  if (bloqueo) {
    throw new ErrorNegocio(
      429,
      'DEMASIADOS_REGISTROS',
      `Se crearon demasiadas cuentas desde esta conexión. Probá de nuevo en ${minutosHasta(bloqueo, ahora)} minutos.`,
      { hasta: bloqueo.toISOString() },
    );
  }
  registro.registrar(conexion, ahora);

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

  // RN35: con 5 contraseñas equivocadas en 15 minutos, ese email queda bloqueado 15 minutos.
  // Vale también para emails que no existen, así la respuesta no revela cuáles tienen cuenta.
  const limitador = limitadoresDe(ctx).ingreso;
  const ahora = ctx.reloj.ahora();
  const bloqueo = limitador.bloqueadoHasta(email, ahora);
  if (bloqueo) {
    throw new ErrorNegocio(
      429,
      'DEMASIADOS_INTENTOS',
      `Demasiados intentos fallidos. Por seguridad, esperá ${minutosHasta(bloqueo, ahora)} minutos antes de volver a intentar.`,
      { hasta: bloqueo.toISOString() },
    );
  }

  const encontrado = await usuariosRepo.porEmailConHash(ctx.db, email);
  // H03 (RN01): una contraseña de más de 72 bytes nunca es la correcta; si se comparara con el hash
  // real, bcrypt miraría solo el principio y dejaría entrar con otra que empiece igual.
  // H07: siempre se hace una comparación (con el hash real o con uno de relleno), así el tiempo
  // de respuesta no revela si el email tiene cuenta.
  const larga = passwordDemasiadoLarga(password);
  const hash = encontrado && !larga ? encontrado.passwordHash : await hashDeRelleno(ctx.bcryptRounds);
  const coincide = await bcrypt.compare(password, hash);
  const correcta = encontrado !== undefined && !larga && coincide;
  if (!encontrado || !correcta) {
    limitador.registrar(email, ahora);
    throw new ErrorNegocio(401, 'CREDENCIALES_INVALIDAS', 'Email o contraseña incorrectos.');
  }
  limitador.olvidar(email);

  const { passwordHash: _omitido, sesionVersion, ...usuario } = encontrado;
  return { usuario, token: firmarToken(ctx, usuario, sesionVersion) };
}

/** RN03: crea el operador inicial si todavía no existe ninguno. */
export async function asegurarOperadorInicial(ctx: Contexto, datos: { email: string; password: string } | undefined): Promise<boolean> {
  if (await usuariosRepo.hayOperador(ctx.db)) return false;
  if (!datos) {
    console.warn('[inicio] No hay operador y faltan INITIAL_OPERADOR_EMAIL / INITIAL_OPERADOR_PASSWORD.');
    return false;
  }
  if (passwordDemasiadoLarga(datos.password)) {
    throw new Error(`INITIAL_OPERADOR_PASSWORD puede tener hasta ${PASSWORD_MAXIMO_BYTES} bytes (72 letras comunes; la ñ y las tildes ocupan 2).`);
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

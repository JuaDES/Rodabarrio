import { randomBytes } from 'node:crypto';

// Toda la configuración sale de variables de entorno (archivo .env en local,
// panel de Render en internet). Ningún secreto está escrito en el código.
export interface Config {
  port: number;
  databaseUrl: string | undefined;
  jwtSecret: string;
  frontendUrls: string[];
  operadorInicial: { email: string; password: string } | undefined;
  bcryptRounds: number;
  /** Intermediarios entre internet y la API: en Render hay tres, Cloudflare, un balanceador y un proxy interno (RN36, H19). Se puede cambiar con TRUST_PROXY. */
  proxiesDeConfianza: number;
}

export function leerConfig(env: NodeJS.ProcessEnv = process.env): Config {
  const produccion = env.NODE_ENV === 'production';
  let jwtSecret = env.JWT_SECRET?.trim() ?? '';
  if (jwtSecret === '') {
    if (produccion) throw new Error('Falta la variable JWT_SECRET.');
    jwtSecret = randomBytes(32).toString('hex');
    console.warn('[config] JWT_SECRET vacío: se usa una clave temporal (las sesiones se pierden al reiniciar).');
  }
  const databaseUrl = env.DATABASE_URL?.trim() || undefined;
  // En producción no se usa la base local temporal: se perderían los datos en cada reinicio.
  if (produccion && !databaseUrl) throw new Error('Falta la variable DATABASE_URL.');
  const email = env.INITIAL_OPERADOR_EMAIL?.trim();
  const password = env.INITIAL_OPERADOR_PASSWORD ?? '';
  return {
    port: Number(env.PORT) || 3000,
    databaseUrl,
    jwtSecret,
    frontendUrls: (env.FRONTEND_URL ?? 'http://localhost:5173').split(',').map((u) => u.trim().replace(/\/$/, '')).filter(Boolean),
    operadorInicial: email && password ? { email, password } : undefined,
    bcryptRounds: Number(env.BCRYPT_ROUNDS) || 10,
    proxiesDeConfianza: env.TRUST_PROXY !== undefined && env.TRUST_PROXY.trim() !== '' ? Number(env.TRUST_PROXY) || 0 : produccion ? 3 : 0,
  };
}

// Único lugar del frontend que hace fetch. Las reglas viven en el backend.
const BASE = (import.meta.env.VITE_API_URL ?? 'http://localhost:3000').replace(/\/$/, '');

export class ErrorApi extends Error {
  constructor(
    public readonly status: number,
    public readonly codigo: string,
    mensaje: string,
    public readonly detalle?: Record<string, unknown>,
  ) {
    super(mensaje);
  }

  /** Errores por campo de un 400 (DATOS_INVALIDOS), si los hay. */
  get erroresPorCampo(): Record<string, string> {
    return (this.detalle?.errores as Record<string, string>) ?? {};
  }
}

/** Convierte una respuesta de error de la API en un ErrorApi con su mensaje. */
export function errorDesdeRespuesta(status: number, cuerpo: unknown): ErrorApi {
  const error = (cuerpo as { error?: { codigo?: string; mensaje?: string; detalle?: Record<string, unknown> } })?.error;
  return new ErrorApi(status, error?.codigo ?? 'ERROR', error?.mensaje ?? 'No se pudo completar la operación.', error?.detalle);
}

let token: string | null = null;
export function usarToken(nuevo: string | null) {
  token = nuevo;
}

// H09: qué hacer cuando la API dice que la sesión ya no sirve (token vencido o inválido).
let alVencer: (() => void) | null = null;
export function alVencerSesion(fn: (() => void) | null) {
  alVencer = fn;
}

export async function pedir<T>(metodo: 'GET' | 'POST' | 'PUT' | 'PATCH', ruta: string, cuerpo?: unknown): Promise<T> {
  const enviado = token;
  let respuesta: Response;
  try {
    respuesta = await fetch(`${BASE}/api${ruta}`, {
      method: metodo,
      headers: {
        ...(cuerpo !== undefined ? { 'Content-Type': 'application/json' } : {}),
        ...(enviado ? { Authorization: `Bearer ${enviado}` } : {}),
      },
      body: cuerpo !== undefined ? JSON.stringify(cuerpo) : undefined,
    });
  } catch {
    throw new ErrorApi(0, 'SIN_CONEXION', 'No se pudo conectar con el servidor. Si recién lo abrís, puede tardar unos 30 segundos en despertar: probá de nuevo.');
  }
  const datos = await respuesta.json().catch(() => null);
  if (!respuesta.ok) {
    const error = errorDesdeRespuesta(respuesta.status, datos);
    // Solo si se mandó un token, la API lo rechazó y sigue siendo el de la sesión actual: una contraseña
    // equivocada al entrar no es esto, y si la persona ya salió a propósito tampoco.
    if (respuesta.status === 401 && enviado && enviado === token && error.codigo === 'SIN_SESION') alVencer?.();
    throw error;
  }
  return datos as T;
}

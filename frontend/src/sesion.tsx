import { createContext, useCallback, useContext, useEffect, useState } from 'react';
import type { ReactNode } from 'react';
import { alVencerSesion, usarToken } from './api/cliente';
import type { Sesion } from './api/tipos';

const CLAVE = 'rodabarrio.sesion';
export const MENSAJE_SESION_VENCIDA = 'Tu sesión venció o se cerró. Entrá de nuevo para seguir.';

/** H09: lee el vencimiento (exp) del token. Si no se puede leer, decide la API. */
export function tokenVencido(token: string, ahora = Date.now()): boolean {
  try {
    const datos = JSON.parse(atob(token.split('.')[1].replace(/-/g, '+').replace(/_/g, '/'))) as { exp?: unknown };
    return typeof datos.exp === 'number' && datos.exp * 1000 <= ahora;
  } catch {
    return false;
  }
}

function leerGuardada(): { sesion: Sesion | null; vencida: boolean } {
  try {
    const guardada = localStorage.getItem(CLAVE);
    if (!guardada) return { sesion: null, vencida: false };
    const sesion = JSON.parse(guardada) as Sesion;
    if (tokenVencido(sesion.token)) {
      localStorage.removeItem(CLAVE);
      return { sesion: null, vencida: true };
    }
    return { sesion, vencida: false };
  } catch {
    return { sesion: null, vencida: false };
  }
}

interface ValorSesion {
  sesion: Sesion | null;
  /** Aviso para la pantalla "Entrar" (por ejemplo, que la sesión venció). */
  aviso: string | null;
  iniciar: (s: Sesion) => void;
  cerrar: () => void;
}

const ContextoSesion = createContext<ValorSesion | null>(null);

export function ProveedorSesion({ children }: { children: ReactNode }) {
  const [estado, setEstado] = useState(() => {
    const { sesion, vencida } = leerGuardada();
    usarToken(sesion?.token ?? null);
    return { sesion, aviso: vencida ? MENSAJE_SESION_VENCIDA : null };
  });

  const terminar = useCallback((aviso: string | null) => {
    usarToken(null);
    try { localStorage.removeItem(CLAVE); } catch { /* nada que borrar */ }
    setEstado({ sesion: null, aviso });
  }, []);

  // Si la API rechaza el token en cualquier pantalla, la sesión se cierra sola con el aviso.
  useEffect(() => {
    alVencerSesion(() => terminar(MENSAJE_SESION_VENCIDA));
    return () => alVencerSesion(null);
  }, [terminar]);

  function iniciar(s: Sesion) {
    usarToken(s.token);
    try { localStorage.setItem(CLAVE, JSON.stringify(s)); } catch { /* sin almacenamiento: la sesión dura hasta recargar */ }
    setEstado({ sesion: s, aviso: null });
  }

  const valor: ValorSesion = { sesion: estado.sesion, aviso: estado.aviso, iniciar, cerrar: () => terminar(null) };
  return <ContextoSesion.Provider value={valor}>{children}</ContextoSesion.Provider>;
}

export function useSesion(): ValorSesion {
  const valor = useContext(ContextoSesion);
  if (!valor) throw new Error('useSesion se usa dentro de ProveedorSesion');
  return valor;
}

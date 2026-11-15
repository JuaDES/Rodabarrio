import { createContext, useContext, useState } from 'react';
import type { ReactNode } from 'react';
import { usarToken } from './api/cliente';
import type { Sesion } from './api/tipos';

const CLAVE = 'rodabarrio.sesion';

function leerGuardada(): Sesion | null {
  try {
    const guardada = localStorage.getItem(CLAVE);
    return guardada ? (JSON.parse(guardada) as Sesion) : null;
  } catch {
    return null;
  }
}

interface ValorSesion {
  sesion: Sesion | null;
  iniciar: (s: Sesion) => void;
  cerrar: () => void;
}

const ContextoSesion = createContext<ValorSesion | null>(null);

export function ProveedorSesion({ children }: { children: ReactNode }) {
  const [sesion, setSesion] = useState<Sesion | null>(() => {
    const s = leerGuardada();
    usarToken(s?.token ?? null);
    return s;
  });

  function iniciar(s: Sesion) {
    usarToken(s.token);
    try { localStorage.setItem(CLAVE, JSON.stringify(s)); } catch { /* sin almacenamiento: la sesión dura hasta recargar */ }
    setSesion(s);
  }

  function cerrar() {
    usarToken(null);
    try { localStorage.removeItem(CLAVE); } catch { /* nada que borrar */ }
    setSesion(null);
  }

  return <ContextoSesion.Provider value={{ sesion, iniciar, cerrar }}>{children}</ContextoSesion.Provider>;
}

export function useSesion(): ValorSesion {
  const valor = useContext(ContextoSesion);
  if (!valor) throw new Error('useSesion se usa dentro de ProveedorSesion');
  return valor;
}

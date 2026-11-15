import { useEffect, useState, type ReactNode } from 'react';
import { Navigate } from 'react-router-dom';
import { ErrorApi } from '../api/cliente';
import type { Rol } from '../api/tipos';
import { useSesion } from '../sesion';

export function Cargando({ texto = 'Cargando…' }: { texto?: string }) {
  return <p className="cargando" role="status">{texto}</p>;
}

export function Aviso({ tipo, children }: { tipo: 'error' | 'exito' | 'info'; children: ReactNode }) {
  return <div className={`aviso aviso-${tipo}`} role={tipo === 'error' ? 'alert' : 'status'}>{children}</div>;
}

export function mensajeDe(error: unknown): string {
  return error instanceof ErrorApi ? error.message : 'Ocurrió un error inesperado.';
}

/** Solo deja pasar si hay sesión y, si se pide, con el rol indicado (RN04). */
export function RutaProtegida({ rol, children }: { rol?: Rol; children: ReactNode }) {
  const { sesion } = useSesion();
  if (!sesion) return <Navigate to="/entrar" replace />;
  if (rol && sesion.usuario.rol !== rol) return <Navigate to={sesion.usuario.rol === 'operador' ? '/operador' : '/estaciones'} replace />;
  return <>{children}</>;
}

/** Carga datos de la API y expone carga, error y recarga. */
export function useDatos<T>(cargar: () => Promise<T>, dependencias: unknown[] = []) {
  const [datos, setDatos] = useState<T | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [cargando, setCargando] = useState(true);
  const [version, setVersion] = useState(0);

  useEffect(() => {
    let vigente = true;
    setCargando(true);
    cargar()
      .then((d) => { if (vigente) { setDatos(d); setError(null); } })
      .catch((e) => { if (vigente) setError(mensajeDe(e)); })
      .finally(() => { if (vigente) setCargando(false); });
    return () => { vigente = false; };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [version, ...dependencias]);

  return { datos, error, cargando, recargar: () => setVersion((v) => v + 1) };
}

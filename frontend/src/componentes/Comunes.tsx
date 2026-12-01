import { useEffect, useState, type ReactNode } from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { ErrorApi } from '../api/cliente';
import type { Rol } from '../api/tipos';
import { useSesion } from '../sesion';

// H10: el plan gratuito de Render duerme la API cuando nadie la usa, y la primera respuesta tarda.
export const AVISO_SERVIDOR_DESPERTANDO =
  'El servidor se está despertando: cuando nadie lo usa por un rato se duerme, y la primera respuesta puede tardar hasta un minuto. No hace falta recargar la página.';

/** H10: devuelve true cuando `activo` lleva encendido más de `ms` milisegundos. */
export function useDemora(activo: boolean, ms = 5000): boolean {
  const [demorado, setDemorado] = useState(false);
  useEffect(() => {
    setDemorado(false);
    if (!activo) return;
    const temporizador = setTimeout(() => setDemorado(true), ms);
    return () => clearTimeout(temporizador);
  }, [activo, ms]);
  return demorado;
}

export function Cargando({ texto = 'Cargando…' }: { texto?: string }) {
  const demorado = useDemora(true);
  return (
    <div role="status">
      <p className="cargando">{texto}</p>
      {demorado && <p className="nota">{AVISO_SERVIDOR_DESPERTANDO}</p>}
    </div>
  );
}

/** H04, H12: recuadro que pide confirmar una acción que no se puede deshacer. */
export function Confirmacion({ titulo, children, textoConfirmar, textoVolver = 'Volver', ocupado = false, onConfirmar, onVolver }: {
  titulo: string;
  children: ReactNode;
  textoConfirmar: string;
  textoVolver?: string;
  ocupado?: boolean;
  onConfirmar: () => void;
  onVolver: () => void;
}) {
  return (
    <div className="confirmacion" role="group" aria-label={titulo}>
      {children}
      <div className="acciones">
        <button type="button" className="chico" disabled={ocupado} onClick={onConfirmar}>{textoConfirmar}</button>
        <button type="button" className="chico secundario" onClick={onVolver}>{textoVolver}</button>
      </div>
    </div>
  );
}

/** H13: el título de la pestaña dice en qué pantalla se está (útil con varias pestañas y con lector de pantalla). */
export function useTitulo(pantalla: string) {
  useEffect(() => {
    document.title = `${pantalla} · RodaBarrio`;
  }, [pantalla]);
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
  const { pathname } = useLocation();
  // H09: se recuerda la pantalla para volver a ella después de entrar.
  if (!sesion) return <Navigate to="/entrar" replace state={{ desde: pathname }} />;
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

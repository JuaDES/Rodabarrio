// Solo formato para mostrar: ninguna regla de negocio.
import type { EstadoVehiculo, TipoVehiculo } from '../api/tipos';

const ZONA = 'America/Argentina/Buenos_Aires';

export function pesos(monto: number): string {
  return `$${monto.toLocaleString('es-AR')}`;
}

export function fechaHora(iso: string): string {
  return new Intl.DateTimeFormat('es-AR', { timeZone: ZONA, day: '2-digit', month: '2-digit', year: 'numeric', hour: '2-digit', minute: '2-digit', hourCycle: 'h23' }).format(new Date(iso));
}

export function hora(iso: string): string {
  return new Intl.DateTimeFormat('es-AR', { timeZone: ZONA, hour: '2-digit', minute: '2-digit', hourCycle: 'h23' }).format(new Date(iso));
}

/** 125 → "2 h 5 min"; 45 → "45 min". */
export function duracion(minutos: number): string {
  const h = Math.floor(minutos / 60);
  const m = minutos % 60;
  return h > 0 ? `${h} h ${m} min` : `${m} min`;
}

/** 425 → "07:05" (minutos:segundos). */
export function cuentaRegresiva(segundos: number): string {
  const s = Math.max(0, Math.floor(segundos));
  return `${String(Math.floor(s / 60)).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}`;
}

export const NOMBRE_TIPO: Record<TipoVehiculo, string> = { bicicleta: 'Bicicleta', monopatin: 'Monopatín' };

export const NOMBRE_ESTADO: Record<EstadoVehiculo, string> = {
  disponible: 'Disponible',
  reservado: 'Reservado',
  en_uso: 'En uso',
  en_mantenimiento: 'En mantenimiento',
};

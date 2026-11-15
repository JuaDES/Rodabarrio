// RN27, RN28 y RN29: cómo se calcula el costo de un viaje.
export const SEGUNDOS_POR_FRACCION = 15 * 60;
export const FRACCIONES_SIN_RECARGO = 8; // 120 minutos (duración máxima)
export const SEGUNDOS_SIN_CARGO = 2 * 60;

export interface DetalleCosto {
  fracciones: number;
  fraccionesConRecargo: number;
  costo: number;
  sinCargo: boolean;
}

export function calcularCosto(segundos: number, precioFraccion: number, mismaEstacion: boolean): DetalleCosto {
  const duracion = Math.max(0, segundos);
  // RN29: menos de 2 minutos y en la misma estación no se cobra.
  if (duracion < SEGUNDOS_SIN_CARGO && mismaEstacion) {
    return { fracciones: 0, fraccionesConRecargo: 0, costo: 0, sinCargo: true };
  }
  // RN27: fracciones de 15 minutos; una fracción empezada se cobra completa (mínimo 1).
  const fracciones = Math.max(1, Math.ceil(duracion / SEGUNDOS_POR_FRACCION));
  // RN28: desde la novena fracción, el doble.
  const normales = Math.min(fracciones, FRACCIONES_SIN_RECARGO);
  const conRecargo = Math.max(0, fracciones - FRACCIONES_SIN_RECARGO);
  return {
    fracciones,
    fraccionesConRecargo: conRecargo,
    costo: normales * precioFraccion + conRecargo * precioFraccion * 2,
    sinCargo: false,
  };
}

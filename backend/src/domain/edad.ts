// RN01 y RN02: edades mínimas.
export const EDAD_MINIMA_REGISTRO = 14;
export const EDAD_MINIMA_MONOPATIN = 16;
export const EDAD_MAXIMA_REGISTRO = 120; // RN01 (H11): una fecha de nacimiento más vieja es un error de tipeo

/** Años cumplidos a una fecha (ambas en formato AAAA-MM-DD). */
export function edadEn(fechaNacimiento: string, fecha: string): number {
  const [anioNac, mesNac, diaNac] = fechaNacimiento.split('-').map(Number);
  const [anio, mes, dia] = fecha.split('-').map(Number);
  let edad = anio - anioNac;
  if (mes < mesNac || (mes === mesNac && dia < diaNac)) edad -= 1;
  return edad;
}

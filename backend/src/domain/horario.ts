// RN06: todas las reglas de horario y de días usan la hora de Argentina.
export const ZONA_HORARIA = 'America/Argentina/Buenos_Aires';

// RN07 y RN08, en minutos desde la medianoche.
export const RESERVA_DESDE = 7 * 60; // 7:00
export const RESERVA_HASTA = 21 * 60 + 20; // 21:20
export const RETIRO_DESDE = 7 * 60; // 7:00
export const RETIRO_HASTA = 21 * 60 + 30; // 21:30

const formato = new Intl.DateTimeFormat('en-CA', {
  timeZone: ZONA_HORARIA,
  year: 'numeric',
  month: '2-digit',
  day: '2-digit',
  hour: '2-digit',
  minute: '2-digit',
  hourCycle: 'h23',
});

export interface HoraLocal {
  fecha: string; // AAAA-MM-DD en Argentina
  minutosDelDia: number; // 0 a 1439
  texto: string; // HH:MM
}

/** Fecha y hora de Argentina para un instante (sin sumar ni restar horas a mano). */
export function horaLocal(instante: Date): HoraLocal {
  const partes = Object.fromEntries(formato.formatToParts(instante).map((p) => [p.type, p.value]));
  const horas = Number(partes.hour);
  const minutos = Number(partes.minute);
  return {
    fecha: `${partes.year}-${partes.month}-${partes.day}`,
    minutosDelDia: horas * 60 + minutos,
    texto: `${partes.hour}:${partes.minute}`,
  };
}

/** RN07: se puede reservar entre las 7:00 y las 21:20 inclusive. */
export function puedeReservar(instante: Date): boolean {
  const { minutosDelDia } = horaLocal(instante);
  return minutosDelDia >= RESERVA_DESDE && minutosDelDia <= RESERVA_HASTA;
}

/** RN08: se puede retirar entre las 7:00 y las 21:30 inclusive. */
export function puedeRetirar(instante: Date): boolean {
  const { minutosDelDia } = horaLocal(instante);
  return minutosDelDia >= RETIRO_DESDE && minutosDelDia <= RETIRO_HASTA;
}

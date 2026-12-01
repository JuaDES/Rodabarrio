// Términos del glosario (docs/glosario.md) como tipos.
export const TIPOS_VEHICULO = ['bicicleta', 'monopatin'] as const;
export type TipoVehiculo = (typeof TIPOS_VEHICULO)[number];

export type EstadoVehiculo = 'disponible' | 'reservado' | 'en_uso' | 'en_mantenimiento';
export type EstadoReserva = 'activa' | 'usada' | 'vencida' | 'cancelada';
export type Rol = 'vecino' | 'operador';

export const DURACION_RESERVA_MINUTOS = 10; // RN15
export const LIMITE_DEUDA = 3000; // RN23
export const RESERVAS_VENCIDAS_PARA_BLOQUEO = 3; // RN19
export const VENTANA_VENCIDAS_HORAS = 168; // RN19: últimos 7 días
export const DURACION_BLOQUEO_HORAS = 24; // RN19
export const INTENTOS_INGRESO_MAXIMOS = 5; // RN35: contraseñas equivocadas seguidas para un mismo email
export const VENTANA_INTENTOS_MINUTOS = 15; // RN35: en este lapso
export const BLOQUEO_INGRESO_MINUTOS = 15; // RN35: duración del bloqueo
export const REGISTROS_POR_CONEXION = 20; // RN36: cuentas nuevas desde una misma dirección de red…
export const VENTANA_REGISTROS_MINUTOS = 60; // RN36: …en este lapso; al llegar al límite, hay que esperarlo
export const PASSWORD_MINIMO_CARACTERES = 8; // RN01
export const PASSWORD_MAXIMO_BYTES = 72; // RN01: bcrypt solo usa los primeros 72 bytes (la ñ y las tildes ocupan 2)

/** RN01: lo que cuenta para el límite de la contraseña son los bytes, no los caracteres. */
export function passwordDemasiadoLarga(password: string): boolean {
  return Buffer.byteLength(password, 'utf8') > PASSWORD_MAXIMO_BYTES;
}

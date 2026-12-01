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

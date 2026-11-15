// Formas de los datos que devuelve la API (docs/plan.md, sección 3).
export type TipoVehiculo = 'bicicleta' | 'monopatin';
export type EstadoVehiculo = 'disponible' | 'reservado' | 'en_uso' | 'en_mantenimiento';
export type Rol = 'vecino' | 'operador';

export interface Usuario {
  id: number;
  nombre: string;
  email: string;
  fechaNacimiento: string;
  rol: Rol;
}

export interface Sesion {
  usuario: Usuario;
  token: string;
}

export interface Estacion {
  id: number;
  nombre: string;
  direccion: string;
  capacidad: number;
  ocupados: number;
  anclajesLibres: number;
  bicicletasDisponibles: number;
  monopatinesDisponibles: number;
  reservados: number;
  enMantenimiento: number;
}

export interface Vehiculo {
  id: number;
  codigo: string;
  tipo: TipoVehiculo;
  estado: EstadoVehiculo;
  estacionId: number | null;
}

export interface EstacionDetalle extends Estacion {
  vehiculosDisponibles: Vehiculo[];
}

export interface Tarifa {
  tipo: TipoVehiculo;
  precioFraccion: number;
  actualizadaEn: string;
}

export interface Reserva {
  id: number;
  vehiculoId: number;
  venceEn: string;
  estado: string;
  vehiculoCodigo?: string;
  vehiculoTipo?: TipoVehiculo;
  estacionNombre?: string;
  segundosRestantes?: number;
}

export interface Viaje {
  id: number;
  vehiculoId: number;
  inicio: string;
  fin: string | null;
  precioFraccion: number;
  costo: number | null;
  fallaInformada: boolean;
  estado: 'en_curso' | 'finalizado';
  vehiculoCodigo: string;
  vehiculoTipo: TipoVehiculo;
  estacionOrigenId: number;
  estacionOrigenNombre: string;
  estacionDestinoNombre: string | null;
}

export interface ViajeEnCurso extends Viaje {
  minutos: number;
  costoHastaAhora: number;
  fracciones: number;
  pasoDuracionMaxima: boolean;
}

export interface MiActividad {
  usuario: Usuario & { edad: number; puedeUsarMonopatin: boolean };
  deuda: number;
  limiteDeuda: number;
  superaLimiteDeuda: boolean;
  reservaActiva: (Reserva & { segundosRestantes: number }) | null;
  viajeEnCurso: ViajeEnCurso | null;
  reservasBloqueadasHasta: string | null;
  ahora: string;
}

export interface Pago {
  id: number;
  monto: number;
  creadoEn: string;
}

export interface VehiculoDetallado extends Vehiculo {
  estacionNombre: string | null;
  usuarioNombre: string | null;
}

export interface EstadoSistema {
  estaciones: Estacion[];
  vehiculos: VehiculoDetallado[];
  tarifas: Tarifa[];
}

export interface Deudor {
  id: number;
  nombre: string;
  email: string;
  deuda: number;
  /** Lo decide el backend (RN23): llegó al límite de deuda. */
  bloqueado: boolean;
}

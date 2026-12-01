import { pedir } from './cliente';
import type {
  Deudor, Estacion, EstacionDetalle, EstadoSistema, MiActividad, Pago, Reserva, Sesion, Tarifa, TipoVehiculo, Viaje, Vehiculo,
} from './tipos';

export const api = {
  registrar: (d: { nombre: string; email: string; password: string; fechaNacimiento: string }) => pedir<Sesion>('POST', '/auth/registro', d),
  entrar: (d: { email: string; password: string }) => pedir<Sesion>('POST', '/auth/entrada', d),

  estaciones: () => pedir<Estacion[]>('GET', '/estaciones'),
  estacion: (id: number) => pedir<EstacionDetalle>('GET', `/estaciones/${id}`),
  tarifas: () => pedir<Tarifa[]>('GET', '/tarifas'),

  salir: () => pedir<null>('POST', '/auth/salida'), // RN37: cierra la sesión también en el servidor
  miActividad: () => pedir<MiActividad>('GET', '/yo'),
  miHistorial: () => pedir<{ viajes: Viaje[]; pagos: Pago[]; deuda: number; totalViajes: number; totalPagos: number }>('GET', '/yo/historial'),
  reservar: (vehiculoId: number) => pedir<Reserva>('POST', '/reservas', { vehiculoId }),
  cancelarReserva: (id: number) => pedir<Reserva>('POST', `/reservas/${id}/cancelar`),
  retirar: (vehiculoId: number) => pedir<Viaje>('POST', '/viajes', { vehiculoId }),
  devolver: (viajeId: number, estacionId: number, falla: boolean) =>
    pedir<{ viaje: Viaje; deuda: number; detalleCosto: { fracciones: number; fraccionesConRecargo: number; costo: number; sinCargo: boolean } }>(
      'POST', `/viajes/${viajeId}/devolver`, { estacionId, falla },
    ),

  estadoSistema: () => pedir<EstadoSistema>('GET', '/operador/estado'),
  crearEstacion: (d: { nombre: string; direccion: string; capacidad: number }) => pedir<Estacion>('POST', '/operador/estaciones', d),
  cambiarCapacidad: (id: number, capacidad: number) => pedir<Estacion>('PATCH', `/operador/estaciones/${id}`, { capacidad }),
  crearVehiculo: (d: { codigo: string; tipo: TipoVehiculo; estacionId: number }) => pedir<Vehiculo>('POST', '/operador/vehiculos', d),
  mantenimiento: (id: number) => pedir<Vehiculo & { reservaCancelada: boolean }>('POST', `/operador/vehiculos/${id}/mantenimiento`),
  reactivar: (id: number) => pedir<Vehiculo>('POST', `/operador/vehiculos/${id}/reactivar`),
  deudores: () => pedir<Deudor[]>('GET', '/operador/deudores'),
  registrarPago: (usuarioId: number, monto: number) => pedir<{ deudaNueva: number }>('POST', '/operador/pagos', { usuarioId, monto }),
  cambiarTarifa: (tipo: TipoVehiculo, precioFraccion: number) => pedir<Tarifa>('PUT', `/operador/tarifas/${tipo}`, { precioFraccion }),
};

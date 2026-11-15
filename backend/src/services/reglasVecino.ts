import type { Consultable } from '../db/db.js';
import { EDAD_MINIMA_MONOPATIN, edadEn } from '../domain/edad.js';
import { ErrorNegocio, conflicto } from '../domain/errores.js';
import { horaLocal } from '../domain/horario.js';
import { LIMITE_DEUDA, type TipoVehiculo } from '../domain/tipos.js';
import { cuentasRepo } from '../repositories/cuentas.repository.js';
import type { Usuario } from '../repositories/usuarios.repository.js';

// Reglas que se repiten al reservar y al retirar.

/** RN23: con deuda de $3000 o más no se puede reservar ni retirar. */
export async function exigirDeudaMenorAlLimite(q: Consultable, usuarioId: number): Promise<void> {
  const deuda = await cuentasRepo.deudaDe(q, usuarioId);
  if (deuda >= LIMITE_DEUDA) {
    throw conflicto('DEUDA_PENDIENTE', `Tenés una deuda de $${deuda}. Con $${LIMITE_DEUDA} o más no podés reservar ni retirar hasta pagar en la asociación.`, { deuda });
  }
}

/** RN02: para monopatines hacen falta 16 años cumplidos. */
export function exigirEdadParaTipo(usuario: Usuario, tipo: TipoVehiculo, ahora: Date): void {
  if (tipo === 'monopatin' && edadEn(usuario.fechaNacimiento, horaLocal(ahora).fecha) < EDAD_MINIMA_MONOPATIN) {
    throw new ErrorNegocio(403, 'EDAD_MONOPATIN', `Para usar monopatines tenés que tener al menos ${EDAD_MINIMA_MONOPATIN} años.`);
  }
}

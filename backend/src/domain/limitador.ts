/**
 * Cuenta intentos por clave (por ejemplo, un email) dentro de una ventana de tiempo
 * y bloquea la clave cuando se supera el máximo. Guarda todo en memoria: se reinicia
 * si el servidor se reinicia, lo que alcanza para frenar ataques de fuerza bruta.
 * Recibe la hora de afuera (el reloj inyectable) para poder probarlo.
 */
export class LimitadorDeIntentos {
  private readonly registros = new Map<string, { intentos: number[]; bloqueadoHasta?: number }>();

  constructor(
    private readonly maximo: number,
    private readonly ventanaMinutos: number,
    private readonly bloqueoMinutos: number,
  ) {}

  /** Si la clave está bloqueada, devuelve hasta cuándo. */
  bloqueadoHasta(clave: string, ahora: Date): Date | undefined {
    const r = this.registros.get(clave);
    if (r?.bloqueadoHasta && r.bloqueadoHasta > ahora.getTime()) return new Date(r.bloqueadoHasta);
    return undefined;
  }

  /** Anota un intento; si con este se llega al máximo dentro de la ventana, bloquea la clave. */
  registrar(clave: string, ahora: Date): void {
    const t = ahora.getTime();
    const desde = t - this.ventanaMinutos * 60_000;
    const r = this.registros.get(clave) ?? { intentos: [] };
    r.intentos = r.intentos.filter((x) => x > desde);
    r.intentos.push(t);
    if (r.intentos.length >= this.maximo) {
      r.bloqueadoHasta = t + this.bloqueoMinutos * 60_000;
      r.intentos = [];
    }
    this.registros.set(clave, r);
    if (this.registros.size > 10_000) this.limpiarViejos(t); // que la memoria no crezca sin fin
  }

  /** Borra los intentos de una clave (por ejemplo, después de un ingreso correcto). */
  olvidar(clave: string): void {
    this.registros.delete(clave);
  }

  private limpiarViejos(t: number): void {
    const desde = t - this.ventanaMinutos * 60_000;
    for (const [clave, r] of this.registros) {
      if ((!r.bloqueadoHasta || r.bloqueadoHasta <= t) && r.intentos.every((x) => x <= desde)) this.registros.delete(clave);
    }
  }
}

/** Minutos enteros que faltan hasta `hasta` (al menos 1). */
export function minutosHasta(hasta: Date, ahora: Date): number {
  return Math.max(1, Math.ceil((hasta.getTime() - ahora.getTime()) / 60_000));
}

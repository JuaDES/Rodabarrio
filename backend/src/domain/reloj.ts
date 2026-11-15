// El sistema nunca le pregunta la hora a la computadora directamente: se la pide
// al reloj. En producción da la hora real; en los tests se fija y se avanza.
export interface Reloj {
  ahora(): Date;
}

export const relojDelSistema: Reloj = { ahora: () => new Date() };

export class RelojDePrueba implements Reloj {
  private instante: Date;
  constructor(inicio: Date | string) {
    this.instante = new Date(inicio);
  }
  ahora(): Date {
    return new Date(this.instante);
  }
  fijar(instante: Date | string): void {
    this.instante = new Date(instante);
  }
  avanzarMinutos(minutos: number): void {
    this.instante = new Date(this.instante.getTime() + minutos * 60_000);
  }
  avanzarSegundos(segundos: number): void {
    this.instante = new Date(this.instante.getTime() + segundos * 1000);
  }
}

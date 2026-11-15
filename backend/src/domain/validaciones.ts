import { datosInvalidos } from './errores.js';

// Validación de lo que llega del cliente: el backend no confía en el frontend.
type Cuerpo = Record<string, unknown>;

/** Mayor valor de un SERIAL de PostgreSQL: tope de cualquier identificador. */
const ID_MAXIMO = 2_147_483_647;

export class Validador {
  private errores: Record<string, string> = {};
  constructor(private readonly cuerpo: Cuerpo) {}

  texto(campo: string, min: number, max: number, nombre = campo): string {
    const valor = this.cuerpo[campo];
    const limpio = typeof valor === 'string' ? valor.trim() : '';
    if (limpio.length < min || limpio.length > max) {
      // "Completá el nombre…" / "Completá la dirección…": así el mensaje concuerda con cualquier campo.
      const campoEnTexto = nombre.charAt(0).toLowerCase() + nombre.slice(1);
      this.errores[campo] = min > 0 ? `Completá ${campoEnTexto} (hasta ${max} caracteres).` : `${nombre} puede tener hasta ${max} caracteres.`;
    }
    return limpio;
  }

  email(campo = 'email'): string {
    const valor = this.cuerpo[campo];
    const limpio = typeof valor === 'string' ? valor.trim().toLowerCase() : '';
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(limpio) || limpio.length > 120) this.errores[campo] = 'Ingresá un email válido.';
    return limpio;
  }

  fecha(campo: string): string {
    const valor = this.cuerpo[campo];
    if (typeof valor !== 'string' || !esFechaReal(valor)) {
      this.errores[campo] = 'Ingresá una fecha válida (AAAA-MM-DD).';
      return '';
    }
    return valor;
  }

  entero(campo: string, min: number, max: number, nombre = campo): number {
    const valor = this.cuerpo[campo];
    if (typeof valor !== 'number' || !Number.isInteger(valor) || valor < min || valor > max) {
      // Los identificadores (vehículo, estación, vecino) no tienen un rango que le sirva al usuario.
      this.errores[campo] = max >= ID_MAXIMO
        ? `Indicá ${nombre.charAt(0).toLowerCase() + nombre.slice(1)}.`
        : `${nombre} tiene que ser un número entero entre ${min} y ${max}.`;
      return 0;
    }
    return valor;
  }

  opcion<T extends string>(campo: string, opciones: readonly T[], nombre = campo): T {
    const valor = this.cuerpo[campo];
    if (!opciones.includes(valor as T)) {
      this.errores[campo] = `${nombre} tiene que ser uno de: ${opciones.join(', ')}.`;
      return opciones[0];
    }
    return valor as T;
  }

  booleano(campo: string): boolean {
    const valor = this.cuerpo[campo];
    if (valor !== undefined && typeof valor !== 'boolean') this.errores[campo] = `${campo} tiene que ser verdadero o falso.`;
    return valor === true;
  }

  error(campo: string, mensaje: string): void {
    this.errores[campo] = mensaje;
  }

  /** Lanza un 400 con todos los errores juntos, si hubo alguno. */
  verificar(): void {
    if (Object.keys(this.errores).length > 0) throw datosInvalidos(this.errores);
  }
}

export function esFechaReal(fecha: string): boolean {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(fecha)) return false;
  const [y, m, d] = fecha.split('-').map(Number);
  const f = new Date(Date.UTC(y, m - 1, d));
  return f.getUTCFullYear() === y && f.getUTCMonth() === m - 1 && f.getUTCDate() === d;
}

export function idDeRuta(valor: string): number {
  const id = Number(valor);
  // Un id mayor al de un SERIAL haría fallar la consulta en PostgreSQL (error 500): se corta acá.
  if (!Number.isInteger(id) || id <= 0 || id > ID_MAXIMO) throw datosInvalidos({ id: 'El identificador no es válido.' });
  return id;
}

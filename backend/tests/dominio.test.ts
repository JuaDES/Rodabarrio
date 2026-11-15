import { describe, expect, it } from 'vitest';
import { edadEn } from '../src/domain/edad.js';
import { horaLocal, puedeReservar, puedeRetirar } from '../src/domain/horario.js';
import { calcularCosto } from '../src/domain/precio.js';
import { Validador } from '../src/domain/validaciones.js';
import { leerConfig } from '../src/config.js';
import { ErrorNegocio } from '../src/domain/errores.js';

// Ayuda: instante a partir de la hora de Argentina (UTC-3 todo el año).
const ar = (fecha: string, hora: string) => new Date(`${fecha}T${hora}:00-03:00`);

describe('T03 — Hora de Argentina y horarios', () => {
  it('RN06: las 23:30 de Argentina son otro día en UTC, pero se usa el día de Argentina', () => {
    const instante = ar('2026-11-18', '23:30');
    expect(instante.toISOString()).toBe('2026-11-19T02:30:00.000Z');
    expect(horaLocal(instante)).toEqual({ fecha: '2026-11-18', minutosDelDia: 23 * 60 + 30, texto: '23:30' });
  });

  it('RN07: se reserva de 7:00 a 21:20 inclusive', () => {
    expect(puedeReservar(ar('2026-11-18', '06:59'))).toBe(false);
    expect(puedeReservar(ar('2026-11-18', '07:00'))).toBe(true);
    expect(puedeReservar(ar('2026-11-18', '21:20'))).toBe(true);
    expect(puedeReservar(ar('2026-11-18', '21:21'))).toBe(false);
  });

  it('RN08: se retira de 7:00 a 21:30 inclusive', () => {
    expect(puedeRetirar(ar('2026-11-18', '06:59'))).toBe(false);
    expect(puedeRetirar(ar('2026-11-18', '07:00'))).toBe(true);
    expect(puedeRetirar(ar('2026-11-18', '21:30'))).toBe(true);
    expect(puedeRetirar(ar('2026-11-18', '21:31'))).toBe(false);
  });
});

describe('T04 — Edad', () => {
  it('RN01/RN02: el día anterior al cumpleaños todavía no cumplió', () => {
    expect(edadEn('2010-11-20', '2026-11-19')).toBe(15);
    expect(edadEn('2010-11-20', '2026-11-20')).toBe(16);
  });

  it('nacido un 29 de febrero cumple el 1 de marzo en años no bisiestos', () => {
    expect(edadEn('2012-02-29', '2026-02-28')).toBe(13);
    expect(edadEn('2012-02-29', '2026-03-01')).toBe(14);
  });
});

describe('T05 — Costo de un viaje', () => {
  const minutos = (m: number, s = 0) => m * 60 + s;

  it('RN27: 15:00 minutos es 1 fracción y 15:01 son 2', () => {
    expect(calcularCosto(minutos(15), 300, false).costo).toBe(300);
    expect(calcularCosto(minutos(15, 1), 300, false).costo).toBe(600);
  });

  it('RN27: un viaje de 16 minutos en bicicleta cuesta $600 (ejemplo de HU07)', () => {
    expect(calcularCosto(minutos(16), 300, false)).toMatchObject({ fracciones: 2, costo: 600 });
  });

  it('RN28: 120:00 minutos son 8 fracciones sin recargo; 120:01 agrega una al doble', () => {
    expect(calcularCosto(minutos(120), 500, false)).toMatchObject({ fracciones: 8, fraccionesConRecargo: 0, costo: 4000 });
    expect(calcularCosto(minutos(120, 1), 500, false)).toMatchObject({ fracciones: 9, fraccionesConRecargo: 1, costo: 5000 });
  });

  it('RN28: 130 minutos en monopatín cuestan 8 × $500 + 1 × $1000 = $5000 (ejemplo de HU07)', () => {
    expect(calcularCosto(minutos(130), 500, false).costo).toBe(5000);
  });

  it('RN29: menos de 2 minutos en la misma estación no se cobra; en otra estación sí', () => {
    expect(calcularCosto(minutos(1, 59), 300, true)).toMatchObject({ costo: 0, sinCargo: true });
    expect(calcularCosto(minutos(1, 59), 300, false).costo).toBe(300);
    expect(calcularCosto(minutos(2), 300, true).costo).toBe(300);
  });

  it('RN27: un viaje de 0 segundos en otra estación cobra la fracción mínima', () => {
    expect(calcularCosto(0, 300, false).costo).toBe(300);
  });
});

describe('Mensajes de validación (encontrados en la prueba en el navegador)', () => {
  const erroresDe = (cuerpo: Record<string, unknown>) => {
    const v = new Validador(cuerpo);
    v.texto('direccion', 1, 120, 'La dirección');
    v.entero('estacionId', 1, 2_147_483_647, 'La estación');
    v.entero('capacidad', 1, 50, 'La capacidad');
    try {
      v.verificar();
      return {};
    } catch (e) {
      return ((e as ErrorNegocio).detalle as { errores: Record<string, string> }).errores;
    }
  };

  it('los campos obligatorios y los identificadores se piden con un mensaje que entiende cualquiera', () => {
    expect(erroresDe({ capacidad: 99 })).toEqual({
      direccion: 'Completá la dirección (hasta 120 caracteres).',
      estacionId: 'Indicá la estación.',
      capacidad: 'La capacidad tiene que ser un número entero entre 1 y 50.',
    });
  });

  it('con datos válidos no hay errores', () => {
    expect(erroresDe({ direccion: 'Las Lilas 350', estacionId: 2, capacidad: 8 })).toEqual({});
  });
});

describe('Configuración en producción', () => {
  it('sin JWT_SECRET o sin DATABASE_URL la API no arranca (no usa una base temporal sin avisar)', () => {
    expect(() => leerConfig({ NODE_ENV: 'production', DATABASE_URL: 'postgresql://servidor/base' })).toThrow('Falta la variable JWT_SECRET.');
    expect(() => leerConfig({ NODE_ENV: 'production', JWT_SECRET: 'clave' })).toThrow('Falta la variable DATABASE_URL.');
    expect(leerConfig({ NODE_ENV: 'production', JWT_SECRET: 'clave', DATABASE_URL: 'postgresql://servidor/base' }).databaseUrl).toBe('postgresql://servidor/base');
  });
});

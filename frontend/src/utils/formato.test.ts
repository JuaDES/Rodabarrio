import { describe, expect, it } from 'vitest';
import { cuentaRegresiva, duracion, fechaHora, hora, pesos } from './formato';
import { errorDesdeRespuesta } from '../api/cliente';

describe('formato', () => {
  it('muestra pesos con separador de miles', () => {
    expect(pesos(5000)).toBe('$5.000');
    expect(pesos(300)).toBe('$300');
  });

  it('muestra fechas y horas en hora de Argentina aunque el instante sea UTC', () => {
    expect(fechaHora('2026-11-17T02:30:00Z')).toBe('16/11/2026, 23:30');
    expect(hora('2026-11-16T13:10:00Z')).toBe('10:10');
  });

  it('duración y cuenta regresiva', () => {
    expect(duracion(45)).toBe('45 min');
    expect(duracion(125)).toBe('2 h 5 min');
    expect(cuentaRegresiva(425)).toBe('07:05');
    expect(cuentaRegresiva(-3)).toBe('00:00');
  });
});

describe('errores de la API', () => {
  it('toma el mensaje y los errores por campo de la respuesta', () => {
    const e = errorDesdeRespuesta(400, { error: { codigo: 'DATOS_INVALIDOS', mensaje: 'Revisá los datos ingresados.', detalle: { errores: { email: 'Ingresá un email válido.' } } } });
    expect(e.status).toBe(400);
    expect(e.message).toBe('Revisá los datos ingresados.');
    expect(e.erroresPorCampo).toEqual({ email: 'Ingresá un email válido.' });
  });

  it('si la respuesta no trae formato conocido usa un mensaje genérico', () => {
    expect(errorDesdeRespuesta(500, null).message).toBe('No se pudo completar la operación.');
  });
});

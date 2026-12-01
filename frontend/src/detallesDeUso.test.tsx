// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import App from './App';
import { api } from './api/endpoints';
import { ProveedorSesion } from './sesion';
import indice from '../index.html?raw';

// Mejoras de gravedad baja: H12, H13, H14 y H15 (docs/mejoras.md). La API se reemplaza por una de prueba.
vi.mock('./api/endpoints', () => ({
  api: {
    estaciones: vi.fn(), tarifas: vi.fn(), estacion: vi.fn(), miActividad: vi.fn(), miHistorial: vi.fn(),
    cancelarReserva: vi.fn(), retirar: vi.fn(), estadoSistema: vi.fn(), salir: vi.fn(),
  },
}));

const USUARIO = { id: 2, nombre: 'Lucía Fernández', email: 'lucia@ejemplo.com', rol: 'vecino' as const, fechaNacimiento: '2000-05-10' };
const b64 = (o: object) => btoa(JSON.stringify(o)).replace(/=+$/, '');
const TOKEN = `${b64({ alg: 'HS256' })}.${b64({ sub: '2', rol: 'vecino', exp: Math.floor(Date.now() / 1000) + 3600 })}.firma`;
const ACTIVIDAD = {
  usuario: { ...USUARIO, edad: 26, puedeUsarMonopatin: true },
  deuda: 0,
  limiteDeuda: 3000,
  superaLimiteDeuda: false,
  reservaActiva: {
    id: 41, vehiculoId: 1, venceEn: new Date(Date.now() + 480_000).toISOString(), estado: 'activa',
    vehiculoCodigo: 'B-001', vehiculoTipo: 'bicicleta', estacionNombre: 'Plaza Central', segundosRestantes: 480,
  },
  viajeEnCurso: null,
  reservasBloqueadasHasta: null,
  ahora: new Date().toISOString(),
};

function abrir(ruta: string, conSesion = true) {
  if (conSesion) localStorage.setItem('rodabarrio.sesion', JSON.stringify({ usuario: USUARIO, token: TOKEN }));
  render(
    <MemoryRouter initialEntries={[ruta]}>
      <ProveedorSesion>
        <App />
      </ProveedorSesion>
    </MemoryRouter>,
  );
}

beforeEach(() => {
  localStorage.clear();
  vi.mocked(api.estaciones).mockResolvedValue([]);
  vi.mocked(api.tarifas).mockResolvedValue([]);
  vi.mocked(api.miActividad).mockResolvedValue(ACTIVIDAD as never);
  vi.mocked(api.cancelarReserva).mockResolvedValue({} as never);
  vi.mocked(api.salir).mockResolvedValue(null);
});
afterEach(() => {
  cleanup();
  vi.clearAllMocks();
});

describe('H12 — Cancelar una reserva pide confirmación', () => {
  it('"Cancelar reserva" pregunta antes, y "No, mantenerla" no cancela', async () => {
    abrir('/mi-actividad');
    fireEvent.click(await screen.findByRole('button', { name: 'Cancelar reserva' }));
    const confirmacion = screen.getByRole('group', { name: 'Confirmar cancelación' });
    expect(confirmacion.textContent).toContain('B-001');
    expect(confirmacion.textContent).toMatch(/otra persona puede reservarlo/);
    fireEvent.click(screen.getByRole('button', { name: 'No, mantenerla' }));
    expect(screen.queryByRole('group', { name: 'Confirmar cancelación' })).toBeNull();
    expect(api.cancelarReserva).not.toHaveBeenCalled();
  });

  it('con "Sí, cancelar reserva" se cancela una sola vez', async () => {
    abrir('/mi-actividad');
    fireEvent.click(await screen.findByRole('button', { name: 'Cancelar reserva' }));
    fireEvent.click(screen.getByRole('button', { name: 'Sí, cancelar reserva' }));
    expect(await screen.findByText('Cancelaste la reserva.')).toBeTruthy();
    expect(api.cancelarReserva).toHaveBeenCalledTimes(1);
    expect(api.cancelarReserva).toHaveBeenCalledWith(41);
  });
});

describe('H13 — El título de la pestaña dice en qué pantalla se está', () => {
  it.each([
    ['/estaciones', false, 'Estaciones · RodaBarrio'],
    ['/entrar', false, 'Entrar · RodaBarrio'],
    ['/registro', false, 'Crear cuenta · RodaBarrio'],
    ['/mi-actividad', true, 'Mi actividad · RodaBarrio'],
    ['/no-existe', false, 'Página no encontrada · RodaBarrio'],
  ])('%s', async (ruta, conSesion, titulo) => {
    abrir(ruta, conSesion);
    await vi.waitFor(() => expect(document.title).toBe(titulo));
  });
});

describe('H14 — El historial avisa si muestra solo los últimos', () => {
  it('con más viajes y pagos de los que se muestran, lo dice', async () => {
    const viaje = {
      id: 1, estado: 'finalizado', inicio: new Date().toISOString(), vehiculoCodigo: 'B-001', vehiculoTipo: 'bicicleta',
      estacionOrigenNombre: 'Plaza Central', estacionDestinoNombre: 'Club Social', costo: 300,
    };
    const pago = { id: 1, usuarioId: 2, monto: 100, creadoEn: new Date().toISOString() };
    vi.mocked(api.miHistorial).mockResolvedValue({ viajes: [viaje], pagos: [pago], deuda: 0, totalViajes: 150, totalPagos: 120 } as never);
    abrir('/historial');
    expect(await screen.findByText(/Se muestran los últimos 1 de 150 viajes/)).toBeTruthy();
    expect(screen.getByText(/Se muestran los últimos 1 de 120 pagos/)).toBeTruthy();
  });

  it('si se muestran todos, no dice nada', async () => {
    vi.mocked(api.miHistorial).mockResolvedValue({ viajes: [], pagos: [], deuda: 0, totalViajes: 0, totalPagos: 0 } as never);
    abrir('/historial');
    await screen.findByRole('heading', { name: 'Historial' });
    expect(screen.queryByText(/Se muestran los últimos/)).toBeNull();
  });
});

describe('H15 — La aplicación tiene ícono de pestaña', () => {
  it('index.html declara un ícono propio', () => {
    expect(indice).toMatch(/<link rel="icon" type="image\/svg\+xml" href="\/favicon\.svg"/);
  });

  it('el ícono existe en public/ y es un SVG', async () => {
    const archivos = import.meta.glob('../public/favicon.svg', { query: '?raw', import: 'default' });
    const cargar = archivos['../public/favicon.svg'];
    expect(cargar).toBeDefined();
    expect(await cargar()).toContain('<svg');
  });
});

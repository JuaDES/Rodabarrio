// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import App from './App';
import { ProveedorSesion } from './sesion';

// H09: qué pasa en la pantalla cuando la API dice que la sesión ya no sirve.

/** Token con el formato de un JWT (la firma no importa: el frontend solo lee el vencimiento). */
function token(venceEnSegundos: number): string {
  const b64 = (o: object) => btoa(JSON.stringify(o)).replace(/=+$/, '').replace(/\+/g, '-').replace(/\//g, '_');
  return `${b64({ alg: 'HS256', typ: 'JWT' })}.${b64({ sub: '2', rol: 'vecino', exp: Math.floor(Date.now() / 1000) + venceEnSegundos })}.firma`;
}
const USUARIO = { id: 2, nombre: 'Lucía Fernández', email: 'lucia@ejemplo.com', rol: 'vecino', fechaNacimiento: '2000-05-10' };

function guardarSesion(venceEnSegundos: number) {
  localStorage.setItem('rodabarrio.sesion', JSON.stringify({ usuario: USUARIO, token: token(venceEnSegundos) }));
}

const json = (status: number, cuerpo: unknown) => Promise.resolve(new Response(JSON.stringify(cuerpo), { status, headers: { 'Content-Type': 'application/json' } }));
const SIN_SESION = { error: { codigo: 'SIN_SESION', mensaje: 'Tenés que entrar para hacer esto.' } };

function abrir(ruta: string) {
  render(
    <MemoryRouter initialEntries={[ruta]}>
      <ProveedorSesion>
        <App />
      </ProveedorSesion>
    </MemoryRouter>,
  );
}

beforeEach(() => localStorage.clear());
afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
});

describe('H09 — Sesión vencida', () => {
  it('si la API responde que la sesión no sirve, se cierra sola y lleva a "Entrar" con un aviso', async () => {
    guardarSesion(3600);
    vi.stubGlobal('fetch', vi.fn(() => json(401, SIN_SESION)));
    abrir('/mi-actividad');
    expect(await screen.findByText(/Tu sesión venció/)).toBeTruthy();
    expect(screen.getByRole('heading', { name: 'Entrar' })).toBeTruthy();
    expect(screen.queryByText('Lucía Fernández')).toBeNull(); // el encabezado ya no muestra al usuario
    expect(localStorage.getItem('rodabarrio.sesion')).toBeNull();
  });

  it('una sesión guardada que ya venció no se usa al abrir la aplicación', async () => {
    guardarSesion(-60);
    const fetch = vi.fn(() => json(200, {}));
    vi.stubGlobal('fetch', fetch);
    abrir('/mi-actividad');
    expect(await screen.findByText(/Tu sesión venció/)).toBeTruthy();
    expect(screen.queryByText('Lucía Fernández')).toBeNull();
    expect(fetch).not.toHaveBeenCalled(); // ni siquiera intenta pedir los datos con el token vencido
  });

  it('una contraseña equivocada al entrar no se confunde con una sesión vencida', async () => {
    vi.stubGlobal('fetch', vi.fn(() => json(401, { error: { codigo: 'CREDENCIALES_INVALIDAS', mensaje: 'Email o contraseña incorrectos.' } })));
    abrir('/entrar');
    fireEvent.change(screen.getByLabelText('Email'), { target: { value: 'lucia@ejemplo.com' } });
    fireEvent.change(screen.getByLabelText('Contraseña'), { target: { value: 'equivocada' } });
    fireEvent.click(screen.getByRole('button', { name: 'Entrar' }));
    expect(await screen.findByText('Email o contraseña incorrectos.')).toBeTruthy();
    expect(screen.queryByText(/Tu sesión venció/)).toBeNull();
  });

  it('después de entrar de nuevo, vuelve a la pantalla donde estaba', async () => {
    guardarSesion(3600);
    let entro = false; // el historial responde 401 hasta que se entra de nuevo
    vi.stubGlobal('fetch', vi.fn((url: string) => {
      if (url.endsWith('/auth/entrada')) { entro = true; return json(200, { usuario: USUARIO, token: token(3600) }); }
      if (url.endsWith('/yo/historial') && entro) return json(200, { deuda: 0, viajes: [], pagos: [] });
      return json(401, SIN_SESION);
    }));
    abrir('/historial');
    await screen.findByText(/Tu sesión venció/);
    fireEvent.change(screen.getByLabelText('Email'), { target: { value: 'lucia@ejemplo.com' } });
    fireEvent.change(screen.getByLabelText('Contraseña'), { target: { value: 'la-correcta' } });
    fireEvent.click(screen.getByRole('button', { name: 'Entrar' }));
    expect(await screen.findByRole('heading', { name: 'Historial' })).toBeTruthy();
  });
});

describe('H08 — "Salir" avisa al servidor (RN37)', () => {
  it('manda la salida con el token de la sesión y vuelve a "Entrar" sin aviso de sesión vencida', async () => {
    guardarSesion(3600);
    const guardada = JSON.parse(localStorage.getItem('rodabarrio.sesion')!).token as string;
    // La salida contesta 401 (por ejemplo, si ya se había salido en otro dispositivo): así se ve que salir
    // a propósito no se confunde con una sesión vencida. Las estaciones y tarifas responden listas vacías.
    const fetch = vi.fn((url: string, _opciones?: RequestInit) => (url.endsWith('/api/auth/salida') ? json(401, SIN_SESION) : json(200, [])));
    vi.stubGlobal('fetch', fetch);
    abrir('/estaciones');
    fireEvent.click(screen.getByRole('button', { name: 'Salir' }));
    expect(await screen.findByRole('heading', { name: 'Entrar' })).toBeTruthy();
    const salida = fetch.mock.calls.find(([url]) => url.endsWith('/api/auth/salida'));
    expect(salida?.[1]?.method).toBe('POST');
    expect((salida?.[1]?.headers as Record<string, string>).Authorization).toBe(`Bearer ${guardada}`);
    expect(screen.queryByText(/Tu sesión venció/)).toBeNull();
    expect(localStorage.getItem('rodabarrio.sesion')).toBeNull();
  });
});

// @vitest-environment jsdom
import { act, cleanup, fireEvent, render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import App from './App';
import { Cargando } from './componentes/Comunes';
import { ProveedorSesion } from './sesion';

// H10: el plan gratuito de Render duerme la API y el primer pedido puede tardar casi un minuto.
const AVISO = /El servidor se está despertando/;

beforeEach(() => {
  vi.useFakeTimers();
  localStorage.clear();
});
afterEach(() => {
  cleanup();
  vi.useRealTimers();
  vi.unstubAllGlobals();
});

describe('H10 — Aviso cuando el servidor tarda en responder', () => {
  it('"Cargando…" suma el aviso recién a los 5 segundos', () => {
    render(<Cargando />);
    expect(screen.getByText('Cargando…')).toBeTruthy();
    act(() => { vi.advanceTimersByTime(4900); });
    expect(screen.queryByText(AVISO)).toBeNull();
    act(() => { vi.advanceTimersByTime(200); });
    expect(screen.getByText(AVISO)).toBeTruthy();
  });

  it('al entrar, si la respuesta tarda, también avisa', () => {
    vi.stubGlobal('fetch', vi.fn(() => new Promise(() => {}))); // la API no contesta
    render(
      <MemoryRouter initialEntries={['/entrar']}>
        <ProveedorSesion>
          <App />
        </ProveedorSesion>
      </MemoryRouter>,
    );
    fireEvent.change(screen.getByLabelText('Email'), { target: { value: 'lucia@ejemplo.com' } });
    fireEvent.change(screen.getByLabelText('Contraseña'), { target: { value: 'clave-segura-1' } });
    fireEvent.click(screen.getByRole('button', { name: 'Entrar' }));
    expect(screen.queryByText(AVISO)).toBeNull();
    act(() => { vi.advanceTimersByTime(5100); });
    expect(screen.getByText(AVISO)).toBeTruthy();
  });
});

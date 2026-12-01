// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { api } from '../../api/endpoints';
import { Deudores } from './PanelOperador';

// La API se reemplaza por una de mentira: el test mira solo lo que hace la pantalla.
vi.mock('../../api/endpoints', () => ({ api: { deudores: vi.fn(), registrarPago: vi.fn() } }));

const LUCIA = { id: 7, nombre: 'Lucía Fernández', email: 'lucia@ejemplo.com', deuda: 3600, bloqueado: true };

beforeEach(() => {
  vi.mocked(api.deudores).mockResolvedValue([LUCIA]);
  vi.mocked(api.registrarPago).mockResolvedValue({ deudaNueva: 600 });
});
afterEach(() => {
  cleanup();
  vi.clearAllMocks();
});

async function pedirPago(monto: string) {
  render(<Deudores recargar={() => {}} />);
  fireEvent.change(await screen.findByLabelText(/Monto/), { target: { value: monto } });
  fireEvent.click(screen.getByRole('button', { name: 'Registrar pago' }));
}

describe('H04 — Registrar un pago pide confirmación (HU13)', () => {
  it('al tocar "Registrar pago" muestra el vecino, el monto y la deuda que queda, y todavía no registra nada', async () => {
    await pedirPago('3000');
    const confirmacion = await screen.findByRole('group', { name: 'Confirmar pago' });
    expect(confirmacion.textContent).toContain('Lucía Fernández');
    expect(confirmacion.textContent).toContain('$3.000');
    expect(confirmacion.textContent).toContain('$3.600');
    expect(confirmacion.textContent).toContain('$600');
    expect(confirmacion.textContent).toMatch(/no se puede deshacer/);
    expect(api.registrarPago).not.toHaveBeenCalled();
  });

  it('con "Sí, registrar pago" el pago se registra una sola vez', async () => {
    await pedirPago('3000');
    fireEvent.click(await screen.findByRole('button', { name: 'Sí, registrar pago' }));
    expect(await screen.findByText(/Pago registrado para Lucía Fernández/)).toBeTruthy();
    expect(api.registrarPago).toHaveBeenCalledTimes(1);
    expect(api.registrarPago).toHaveBeenCalledWith(7, 3000);
  });

  it('con "Volver" no se registra nada y el monto escrito queda como estaba', async () => {
    await pedirPago('3000');
    fireEvent.click(await screen.findByRole('button', { name: 'Volver' }));
    expect(screen.queryByRole('group', { name: 'Confirmar pago' })).toBeNull();
    expect((screen.getByLabelText(/Monto/) as HTMLInputElement).value).toBe('3000');
    expect(api.registrarPago).not.toHaveBeenCalled();
  });
});

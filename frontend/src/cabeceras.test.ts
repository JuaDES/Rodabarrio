import { describe, expect, it } from 'vitest';
// Archivo que Netlify lee para mandar cabeceras con cada página publicada.
import encabezados from '../public/_headers?raw';

/** Devuelve las cabeceras que el archivo _headers pone para todas las rutas ("/*"). */
function cabecerasParaTodo(texto: string): Record<string, string> {
  const resultado: Record<string, string> = {};
  let dentro = false;
  for (const linea of texto.split(/\r?\n/)) {
    if (linea.trim() === '' || linea.trim().startsWith('#')) continue;
    if (!/^\s/.test(linea)) { dentro = linea.trim() === '/*'; continue; }
    if (dentro) {
      const i = linea.indexOf(':');
      resultado[linea.slice(0, i).trim().toLowerCase()] = linea.slice(i + 1).trim();
    }
  }
  return resultado;
}

describe('H05 — Cabeceras de seguridad del frontend publicado (public/_headers)', () => {
  const c = cabecerasParaTodo(encabezados);

  it('no deja que otra página muestre la aplicación dentro de un marco (clickjacking)', () => {
    expect(c['x-frame-options']).toBe('DENY');
    expect(c['content-security-policy']).toContain("frame-ancestors 'none'");
  });

  it('solo permite scripts y estilos propios, y pedidos a la API publicada y a la de la versión mejorada (H18)', () => {
    const csp = c['content-security-policy'];
    expect(csp).toContain("default-src 'self'");
    expect(csp).toContain("script-src 'self'");
    expect(csp).not.toContain('unsafe-inline');
    expect(csp).toMatch(/connect-src 'self' https:\/\/rodabarrio-api\.onrender\.com https:\/\/rodabarrio-api-mejorada\.onrender\.com(;|$)/);
  });

  it('manda las demás cabeceras básicas', () => {
    expect(c['x-content-type-options']).toBe('nosniff');
    expect(c['referrer-policy']).toBe('strict-origin-when-cross-origin');
    expect(c['permissions-policy']).toContain('geolocation=()');
  });
});

// Preparación de los tests del frontend (vite.config.ts → test.setupFiles).
// Node 25 o más nuevo define su propio localStorage, que queda vacío (undefined) si no se le pasa
// --localstorage-file, y tapa el del navegador simulado (jsdom). En los tests de pantallas se usa el de jsdom.
const global = globalThis as { localStorage?: Storage; jsdom?: { window: Window } };
if (global.jsdom && !global.localStorage) {
  Object.defineProperty(globalThis, 'localStorage', { value: global.jsdom.window.localStorage, configurable: true, writable: true });
}

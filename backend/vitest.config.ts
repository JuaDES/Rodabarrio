import { defineConfig } from 'vitest/config';

export default defineConfig({
  test: {
    // Cada archivo de tests levanta su propia base; se corren de a uno para no
    // pisarse cuando se usa una base de prueba compartida (DATABASE_URL_TEST).
    fileParallelism: false,
    testTimeout: 30000,
    hookTimeout: 60000,
  },
});

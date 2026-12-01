import { crearApp } from './app.js';
import { leerConfig } from './config.js';
import { conectar } from './db/conectar.js';
import { migrar } from './db/migrar.js';
import { relojDelSistema } from './domain/reloj.js';
import { asegurarOperadorInicial } from './services/auth.service.js';
import type { Contexto } from './services/contexto.js';

async function iniciar() {
  const config = leerConfig();
  const db = await conectar(config.databaseUrl);
  const aplicadas = await migrar(db);
  if (aplicadas.length > 0) console.log('[db] migraciones aplicadas:', aplicadas.join(', '));

  const ctx: Contexto = { db, reloj: relojDelSistema, jwtSecret: config.jwtSecret, bcryptRounds: config.bcryptRounds };
  if (await asegurarOperadorInicial(ctx, config.operadorInicial)) console.log('[inicio] operador inicial creado.');

  crearApp(ctx, config.frontendUrls, config.proxiesDeConfianza).listen(config.port, () => {
    console.log(`[inicio] API de RodaBarrio en http://localhost:${config.port}/api`);
  });
}

iniciar().catch((error) => {
  console.error('[inicio] no se pudo iniciar:', error instanceof Error ? error.message : error);
  process.exit(1);
});

// npm run migrar: aplica las migraciones pendientes en la base de DATABASE_URL.
import { conectar } from './conectar.js';
import { migrar } from './migrar.js';

const db = await conectar(process.env.DATABASE_URL);
const aplicadas = await migrar(db);
console.log(aplicadas.length ? `Migraciones aplicadas: ${aplicadas.join(', ')}` : 'No había migraciones pendientes.');
await db.cerrar();

# RodaBarrio

Sistema de préstamo de bicicletas y monopatines de la **Asociación Vecinal Los Aromos**. Los vecinos ven qué hay en cada estación, reservan un vehículo por 10 minutos, lo retiran, lo devuelven en cualquier estación con lugar y ven cuánto deben. El operador de la asociación controla el estado de las estaciones y los vehículos, da de alta estaciones y vehículos, manda vehículos a mantenimiento, registra los pagos en la sede y cambia las tarifas.

**Aplicación publicada:** https://rodabarrio.netlify.app

**API publicada:** https://rodabarrio-api.onrender.com

Proyecto final del bootcamp Generación T (Módulo 5), hecho con desarrollo guiado por especificación y un equipo de agentes (ver `AGENTS.md`).

## Qué puede hacer cada uno

| Rol | Puede |
|---|---|
| Visitante | Ver estaciones, vehículos disponibles y tarifas; crear una cuenta (desde los 14 años). |
| Vecino | Reservar (10 minutos), cancelar, retirar, devolver (informando una falla si hay), ver su actividad, su deuda y su historial. Monopatines desde los 16 años. |
| Operador | Ver el estado de todo el sistema, crear estaciones y cambiar su capacidad, dar de alta vehículos, mandarlos a mantenimiento y reactivarlos, ver deudores y registrar pagos, cambiar tarifas. |

Reglas principales: se reserva de 7:00 a 21:20 y se retira de 7:00 a 21:30 (hora de Argentina); se devuelve a cualquier hora. Se cobra por fracción de 15 minutos (bicicleta $300, monopatín $500); desde las 2 horas cada fracción cuesta el doble; menos de 2 minutos y en la misma estación es sin cargo. Con $3.000 de deuda o más no se puede reservar ni retirar. Todas las reglas están en `docs/spec.md` (RN01 a RN37; RN35 a RN37 se agregaron en las mejoras).

## Tecnologías

| Parte | Tecnología |
|---|---|
| Frontend | React 18, TypeScript, Vite, React Router, Vitest |
| Tests del frontend | Vitest; las pantallas se prueban con Testing Library sobre jsdom (un navegador simulado) |
| Backend | Node.js, TypeScript, Express, JWT, bcryptjs |
| Base de datos | PostgreSQL en Neon (en la computadora, si no hay `DATABASE_URL`, PGlite) |
| Tests del backend | Vitest + Supertest sobre PostgreSQL real (PGlite en memoria o la base de prueba de Neon) |
| Publicación | Netlify (frontend), Render (backend), Neon (base) |

## Estructura

```
rodabarrio/
├── AGENTS.md              Reglas del proyecto y equipo de agentes
├── .cursor/rules/         Un archivo por agente (analista, arquitecto, devs, tester, revisor)
├── docs/                  idea, preguntas, decisiones, glosario, spec, plan, tasks, informe y pruebas
├── backend/               API (src/routes, services, repositories, domain, http, db) + migrations + tests
├── frontend/              Aplicación web (src/api, paginas, componentes, utils)
└── postman/               Colección y entorno de Postman
```

## Cómo correrlo en la computadora

Hace falta Node.js 22 o más nuevo. La guía completa, paso a paso y para Windows, está en `GUIA_PASO_A_PASO.pdf` (carpeta del Módulo 5).

1. **Backend**
   ```bash
   cd backend
   npm install
   ```
   Copiá `backend/.env.example` como `backend/.env` y completá `JWT_SECRET`, `INITIAL_OPERADOR_EMAIL` e `INITIAL_OPERADOR_PASSWORD` (los elegís vos). Si dejás `DATABASE_URL` vacía, la API usa una base local en `backend/data/`; para usar Neon, pegá ahí tu cadena de conexión.
   ```bash
   npm run dev
   ```
   La API queda en `http://localhost:3000` (probá `http://localhost:3000/api/salud`). Las migraciones y los datos iniciales (4 estaciones, 12 vehículos, 2 tarifas) se cargan solos al iniciar; el operador inicial se crea con el email y la clave del `.env`.

2. **Frontend** (en otra terminal)
   ```bash
   cd frontend
   npm install
   npm run dev
   ```
   Abrí `http://localhost:5173`. Si la API no está en `http://localhost:3000`, copiá `frontend/.env.example` como `frontend/.env` y cambiá `VITE_API_URL`.

## Tests

```bash
cd backend
npm test
```
```bash
cd frontend
npm test
```

Resultado de la última corrida: backend **106 tests en 8 archivos, todos pasan**; frontend **29 tests en 6 archivos, todos pasan** (detalle en `docs/informe.md`).

## Postman

En Postman: *Import* → `postman/RodaBarrio.postman_collection.json` y `postman/RodaBarrio-local.postman_environment.json`. En el entorno completá `operadorEmail` y `operadorPassword` con los del operador inicial de tu `.env` (no se guardan en la colección). Con la API corriendo, usá *Run collection*: las carpetas van en orden (públicos, vecino, operador) y cada pedido guarda lo que necesita el siguiente. Para la versión publicada, cambiá `baseUrl` por el enlace de Render.

Reservar y retirar solo funcionan dentro del horario del servicio: fuera de horario esos pedidos responden 409 `FUERA_DE_HORARIO`, que es lo correcto.

## Variables de entorno

| Variable | Dónde | Para qué |
|---|---|---|
| `PORT` | backend | Puerto de la API (Render lo pone solo). |
| `DATABASE_URL` | backend | Cadena de conexión de Neon. Obligatoria en producción (vacía solo en la computadora: usa la base local). |
| `DATABASE_URL_TEST` | backend | Base de Neon solo para tests (opcional). |
| `JWT_SECRET` | backend | Clave para firmar las sesiones. Obligatoria en producción. |
| `FRONTEND_URL` | backend | Dirección del frontend permitida por CORS (varias, separadas por coma). |
| `INITIAL_OPERADOR_EMAIL`, `INITIAL_OPERADOR_PASSWORD` | backend | Operador que se crea al iniciar si no hay ninguno (contraseña de hasta 72 bytes). |
| `TRUST_PROXY` | backend | Opcional. Cuántos proxies hay delante de la API (en producción vale 3 si se deja vacía, que es lo que hay en Render: Cloudflare, un balanceador y un proxy interno). Sirve para saber desde qué conexión llega cada pedido (RN36). |
| `VITE_API_URL` | frontend | Dirección del backend. |

Los archivos `.env` no se suben al repositorio (están en `.gitignore`); solo se suben los `.env.example`, sin valores reales.

## Documentación

| Archivo | Contenido |
|---|---|
| `docs/idea.md` | La idea y el contexto del cliente. |
| `docs/preguntas-abiertas.md` | Preguntas al cliente y sus respuestas. |
| `docs/decisiones.md` | Decisiones tomadas y por qué. |
| `docs/glosario.md` | Palabras del dominio. |
| `docs/spec.md` | Reglas de negocio, historias de usuario y casos borde. |
| `docs/plan.md` | Arquitectura, base de datos, API y decisiones técnicas. |
| `docs/tasks.md` | Tareas en orden de dependencias. |
| `docs/informe.md` | Cómo se trabajó y resultados reales de las pruebas. |
| `docs/pruebas/` | Salidas de las corridas de tests y de Postman. |
| `docs/mejoras.md` | Hallazgos encontrados al intentar romper la aplicación y sus correcciones. |

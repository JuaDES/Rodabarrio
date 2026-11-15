# RodaBarrio — Tareas

> Autor: agente arquitecto, a partir de `spec.md` y `plan.md`. Ordenadas por **dependencias**, no por número de historia. Cada tarea sigue el ciclo de `AGENTS.md`: tester (rojo) → dev (verde) → revisor → commit → marcar.
>
> **Terminada** significa: pasan los tests indicados y el revisor la aprobó.

## Control

| Tarea | Título | Estado |
|---|---|---|
| T01 | Proyecto backend y framework de tests | ✅ Hecha |
| T02 | Migraciones y esquema de la base | ✅ Hecha |
| T03 | Hora de Argentina y horarios | ✅ Hecha |
| T04 | Cálculo de edad | ✅ Hecha |
| T05 | Cálculo del costo de un viaje | ✅ Hecha |
| T06 | Datos iniciales y operador inicial | ✅ Hecha |
| T07 | Registro y entrada | ✅ Hecha |
| T08 | Sesión y roles | ✅ Hecha |
| T09 | Estaciones, disponibilidad y tarifas públicas | ✅ Hecha |
| T10 | Vencimiento de reservas | ✅ Hecha |
| T11 | Reservar un vehículo | ✅ Hecha |
| T12 | Bloqueo por reservas vencidas | ✅ Hecha |
| T13 | Cancelar una reserva | ✅ Hecha |
| T14 | Retirar un vehículo | ✅ Hecha |
| T15 | Devolver un vehículo | ✅ Hecha |
| T16 | Mi actividad e historial | ✅ Hecha |
| T17 | Estado del sistema y estaciones (operador) | ✅ Hecha |
| T18 | Alta de vehículos y mantenimiento (operador) | ✅ Hecha |
| T19 | Deudores y pagos (operador) | ✅ Hecha |
| T20 | Tarifas (operador) | ✅ Hecha |
| T21 | Base del frontend | ✅ Hecha |
| T22 | Pantallas del vecino | ✅ Hecha |
| T23 | Pantallas del operador | ✅ Hecha |
| T24 | Colección de Postman, README e informe | ✅ Hecha |
| T25 | Publicación en internet | ⬜ Pendiente |

## Etapa 1 — Base

### T01 — Proyecto backend y framework de tests
- **Agente:** dev backend (excepción: es la única tarea en la que el dev crea el primer test, porque todavía no existe la herramienta de tests).
- **Qué hacer:** crear `backend/` con Node, TypeScript, Express, Vitest y Supertest; carpetas `routes`, `services`, `repositories`, `domain`, `http`, `db`; `.env.example` sin valores reales; endpoint `GET /api/salud`.
- **RN / HU:** — (infraestructura).
- **Depende de:** —.
- **Terminada cuando:** `npm test` corre y pasa el test de `/api/salud`; `npm run build` sin errores.

### T02 — Migraciones y esquema de la base
- **Agente:** tester + dev backend.
- **Qué hacer:** migración `001` con las tablas del plan, sus CHECK y los índices únicos parciales; comando `npm run migrar`; base de prueba con PGlite o `DATABASE_URL_TEST`.
- **RN / HU:** RN10, RN12, RN16, RN17, RN26, RN32 (restricciones en la base).
- **Depende de:** T01.
- **Terminada cuando:** pasan los tests de esquema: dos reservas activas del mismo vehículo fallan, dos canceladas no; un vehículo en uso con estación falla; capacidad 0 o 51 falla; pago de 0 falla.

### T03 — Hora de Argentina y horarios
- **Agente:** tester + dev backend.
- **Qué hacer:** `domain/horario.ts` con `horaLocal`, `puedeReservar` y `puedeRetirar`, y el reloj inyectable (real y de prueba).
- **RN / HU:** RN06, RN07, RN08.
- **Depende de:** T01.
- **Terminada cuando:** pasan los tests de 6:59, 7:00, 21:20, 21:21, 21:30, 21:31 y de las 23:30 de Argentina (otro día en UTC).

### T04 — Cálculo de edad
- **Agente:** tester + dev backend.
- **Qué hacer:** `domain/edad.ts` con `edadEn(fechaNacimiento, fechaLocal)`.
- **RN / HU:** RN01, RN02.
- **Depende de:** T03.
- **Terminada cuando:** pasan los tests del día anterior al cumpleaños, el día del cumpleaños y el 29 de febrero.

### T05 — Cálculo del costo de un viaje
- **Agente:** tester + dev backend.
- **Qué hacer:** `domain/precio.ts` con `calcularCosto(segundos, precioFraccion, mismaEstacion)`.
- **RN / HU:** RN27, RN28, RN29 / HU07.
- **Depende de:** T01.
- **Terminada cuando:** pasan los casos borde de la spec: 15:00 y 15:01, 120:00 y 120:01, 1:59 en la misma estación y en otra, y el ejemplo de 130 minutos de monopatín = $5000.

### T06 — Datos iniciales y operador inicial
- **Agente:** tester + dev backend.
- **Qué hacer:** migración `002` con las 4 estaciones, 12 vehículos y 2 tarifas; crear el operador inicial desde `INITIAL_OPERADOR_EMAIL` e `INITIAL_OPERADOR_PASSWORD` si no existe ninguno.
- **RN / HU:** RN03, RN26.
- **Depende de:** T02.
- **Terminada cuando:** pasan los tests: hay 4 estaciones y 2 tarifas; el operador se crea una sola vez aunque el servidor arranque dos veces.

## Etapa 2 — Usuarios

### T07 — Registro y entrada
- **Agente:** tester + dev backend.
- **Qué hacer:** `POST /api/auth/registro` y `POST /api/auth/entrada` con bcrypt y JWT.
- **RN / HU:** RN01, RN04, RN05 / HU01, HU02.
- **Depende de:** T04, T06.
- **Terminada cuando:** pasan los criterios de HU01 y HU02 (13 y 14 años, email repetido, contraseña corta, contraseña mal sin decir cuál dato falló, la respuesta nunca incluye el hash).

### T08 — Sesión y roles
- **Agente:** tester + dev backend.
- **Qué hacer:** middlewares `requiereSesion` y `requiereRol`; manejo central de errores.
- **RN / HU:** RN04.
- **Depende de:** T07.
- **Terminada cuando:** sin token responde 401; token inválido 401; vecino en ruta de operador 403.

## Etapa 3 — Disponibilidad

### T09 — Estaciones, disponibilidad y tarifas públicas
- **Agente:** tester + dev backend.
- **Qué hacer:** `GET /api/estaciones`, `GET /api/estaciones/:id`, `GET /api/tarifas`.
- **RN / HU:** RN10, RN11 / HU03.
- **Depende de:** T06.
- **Terminada cuando:** pasa el ejemplo de HU03 (3 bicicletas disponibles y 5 anclajes libres).

### T10 — Vencimiento de reservas
- **Agente:** tester + dev backend.
- **Qué hacer:** `vencerReservas(cliente, ahora)` que marca vencidas las reservas activas con vencimiento pasado y libera sus vehículos; se llama al empezar cada operación y consulta.
- **RN / HU:** RN18 / HU03, HU05.
- **Depende de:** T02, T03.
- **Terminada cuando:** con el reloj avanzado 10 minutos, la reserva queda vencida y el vehículo disponible.

## Etapa 4 — Reservas (la parte más difícil: concurrencia)

### T11 — Reservar un vehículo
- **Agente:** tester + dev backend.
- **Qué hacer:** `POST /api/reservas` en una transacción que bloquea usuario y vehículo.
- **RN / HU:** RN02, RN07, RN15, RN16, RN17, RN23 / HU04.
- **Depende de:** T08, T09, T10.
- **Terminada cuando:** pasan los criterios de HU04, incluida la prueba de dos reservas simultáneas (una 201 y otra 409).

### T12 — Bloqueo por reservas vencidas
- **Agente:** tester + dev backend.
- **Qué hacer:** antes de reservar, contar vencidas de las últimas 168 horas y calcular el fin del bloqueo.
- **RN / HU:** RN19 / HU04.
- **Depende de:** T11.
- **Terminada cuando:** con 3 vencidas se rechaza; 24 horas después de la última se permite; las canceladas no cuentan.

### T13 — Cancelar una reserva
- **Agente:** tester + dev backend.
- **Qué hacer:** `POST /api/reservas/:id/cancelar`.
- **RN / HU:** RN20 / HU05.
- **Depende de:** T11.
- **Terminada cuando:** pasan los criterios de HU05; no se puede cancelar la reserva de otro.

## Etapa 5 — Viajes

### T14 — Retirar un vehículo
- **Agente:** tester + dev backend.
- **Qué hacer:** `POST /api/viajes`; congela la tarifa; marca la reserva como usada.
- **RN / HU:** RN02, RN08, RN17, RN21, RN22, RN23, RN30 / HU06.
- **Depende de:** T11, T05.
- **Terminada cuando:** pasan los criterios de HU06.

### T15 — Devolver un vehículo
- **Agente:** tester + dev backend.
- **Qué hacer:** `POST /api/viajes/:id/devolver`; estación llena con alternativas; falla informada; costo.
- **RN / HU:** RN09, RN24, RN25, RN27, RN28, RN29, RN30, RN31 / HU07.
- **Depende de:** T14.
- **Terminada cuando:** pasan los criterios de HU07, incluida la estación llena y el cambio de tarifa durante el viaje.

### T16 — Mi actividad e historial
- **Agente:** tester + dev backend.
- **Qué hacer:** `GET /api/yo` (deuda, reserva activa, viaje en curso con costo hasta el momento) y `GET /api/yo/historial`.
- **RN / HU:** RN31 / HU08.
- **Depende de:** T15.
- **Terminada cuando:** pasan los criterios de HU08.

## Etapa 6 — Operador

### T17 — Estado del sistema y estaciones
- **Agente:** tester + dev backend.
- **Qué hacer:** `GET /api/operador/estado`, `POST /api/operador/estaciones`, `PATCH /api/operador/estaciones/:id`.
- **RN / HU:** RN12, RN13 / HU09, HU10.
- **Depende de:** T08, T09.
- **Terminada cuando:** pasan los criterios de HU09 y HU10.

### T18 — Alta de vehículos y mantenimiento
- **Agente:** tester + dev backend.
- **Qué hacer:** alta de vehículos, mantenimiento y reactivación.
- **RN / HU:** RN14, RN33, RN34 / HU11, HU12.
- **Depende de:** T17, T11.
- **Terminada cuando:** pasan los criterios de HU11 y HU12 (incluida la reserva cancelada que no cuenta como vencida).

### T19 — Deudores y pagos
- **Agente:** tester + dev backend.
- **Qué hacer:** `GET /api/operador/deudores` y `POST /api/operador/pagos`.
- **RN / HU:** RN31, RN32 / HU13.
- **Depende de:** T15.
- **Terminada cuando:** pasan los criterios de HU13.

### T20 — Tarifas
- **Agente:** tester + dev backend.
- **Qué hacer:** `PUT /api/operador/tarifas/:tipo`.
- **RN / HU:** RN26, RN30 / HU14.
- **Depende de:** T14.
- **Terminada cuando:** pasan los criterios de HU14.

## Etapa 7 — Frontend y entrega

### T21 — Base del frontend
- **Agente:** dev frontend.
- **Qué hacer:** proyecto Vite + React + TypeScript, React Router, cliente de API en `src/api/`, manejo de sesión, layout responsive, tests de las funciones de formato.
- **RN / HU:** RN04.
- **Depende de:** T08.
- **Terminada cuando:** `npm test` y `npm run build` sin errores; navegación entre pantallas.

### T22 — Pantallas del vecino
- **Agente:** dev frontend.
- **Qué hacer:** registro, entrada, estaciones, detalle de estación con reservar y retirar, mi actividad con cancelar y devolver, historial.
- **RN / HU:** HU01 a HU08.
- **Depende de:** T21, T16.
- **Terminada cuando:** recorrido completo en el navegador (escritorio y celular) contra la API local.

### T23 — Pantallas del operador
- **Agente:** dev frontend.
- **Qué hacer:** panel de estado, estaciones, vehículos y mantenimiento, deudores y pagos, tarifas.
- **RN / HU:** HU09 a HU14.
- **Depende de:** T21, T20.
- **Terminada cuando:** recorrido completo en el navegador contra la API local.

### T24 — Colección de Postman, README e informe
- **Agente:** dev backend (colección), analista (README e informe).
- **Qué hacer:** colección con todos los endpoints y ejemplos; README; `docs/informe.md` con el plan, el orden de las tareas y las pruebas.
- **RN / HU:** todas.
- **Depende de:** T23.
- **Terminada cuando:** cada endpoint de la colección se probó contra la API local y los resultados están en el informe.

### T25 — Publicación en internet
- **Agente:** persona responsable del proyecto (requiere sus cuentas).
- **Qué hacer:** base en Neon (producción y tests), backend en Render, frontend en Netlify, variables de entorno y CORS; **correr `npm test` del backend con `DATABASE_URL_TEST` apuntando a la base de tests de Neon** (obligatorio: es la única corrida que prueba los bloqueos de filas de RN16, RN17, RN24 y RN32 en PostgreSQL real; ver `docs/pruebas/revisiones.md`); completar los links públicos en el README y el informe, y el resultado de esa corrida en el informe.
- **RN / HU:** —.
- **Depende de:** T24.
- **Terminada cuando:** los 85 tests del backend pasan contra Neon; la aplicación publicada responde y se probó el recorrido principal desde internet. Si en Neon falla un test de concurrencia, se reabre la tarea que corresponda (T11, T14, T15 o T19).

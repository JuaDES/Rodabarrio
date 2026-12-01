# AGENTS.md — RodaBarrio

Reglamento de la obra: vale para todos los agentes que trabajen en este repositorio.

## El proyecto

RodaBarrio es una aplicación web para que los vecinos del barrio Los Aromos reserven, retiren y devuelvan bicicletas y monopatines de cuatro estaciones, y para que el operador de la asociación administre estaciones, vehículos, mantenimiento, tarifas y pagos.

## Documentos y fuente de verdad

| Documento | Para qué |
|---|---|
| `docs/spec.md` | **Fuente de verdad.** Reglas de negocio (RN) e historias de usuario (HU). |
| `docs/glosario.md` | Significado de cada término. Usar siempre estos términos. |
| `docs/idea.md` | Lo que pidió el cliente, pasado en limpio. |
| `docs/decisiones.md` | Cada pregunta al cliente con su respuesta (D01…). |
| `docs/preguntas-abiertas.md` | Dudas que surgieron y en qué decisión se respondieron. |
| `docs/plan.md` | Arquitectura, base de datos, API y dónde vive cada regla. |
| `docs/tasks.md` | Tareas ordenadas por dependencias, con su estado. |
| `docs/informe.md` | Informe final: plan, orden de las tareas y pruebas realizadas. |

## Stack

- **Backend:** Node.js 22 o superior, TypeScript, Express, en capas `routes` → `services` → `repositories`. PostgreSQL con el driver `pg`. Tests con Vitest y Supertest.
- **Frontend:** React 18, TypeScript, Vite, React Router. Tests con Vitest (las pantallas, con Testing Library sobre jsdom).
- **Despliegue:** frontend en Netlify, backend en Render, base en Neon.

## Reglas para todos los agentes

1. Antes de actuar, leer `docs/spec.md`, `docs/glosario.md` y la tarea de `docs/tasks.md`.
2. No inventar reglas. Si algo no está en la spec, frenar y preguntar al analista.
3. Cada cambio tiene que decir qué RN y qué HU cumple.
4. Una tarea por vez, con cambios chicos. No adelantar trabajo de otras tareas.
5. No tocar archivos fuera del área propia del agente.
6. Si un pedido contradice la spec, avisar antes de hacer nada.
7. Usar los términos del glosario en el código, los mensajes y los tests.
8. Nunca escribir secretos (contraseñas, cadenas de conexión, claves) en el código ni en documentos: van en `.env`, que no se sube al repositorio. Mantener `.env.example` sin valores reales.
9. No instalar dependencias sin explicar para qué sirven.
10. Al terminar, listar los archivos tocados y qué RN cubre cada uno.

## Los agentes

| Agente | Archivo de reglas | Rol |
|---|---|---|
| Analista | `.cursor/rules/analista.mdc` | Dueño de la spec, las decisiones y el glosario. No escribe código. |
| Arquitecto | `.cursor/rules/arquitecto.mdc` | Escribe `plan.md` y `tasks.md`. Decide base de datos, API y capas. |
| Dev backend | `.cursor/rules/dev-backend.mdc` | Implementa la API y las reglas en `backend/`. |
| Dev frontend | `.cursor/rules/dev-frontend.mdc` | Implementa las pantallas en `frontend/`. |
| Tester | `.cursor/rules/tester.mdc` | Escribe los tests a partir de los criterios de aceptación. |
| Revisor | `.cursor/rules/revisor.mdc` | Revisa cada cambio contra la spec y da su veredicto. Solo lectura. |

## Ciclo de cada tarea

1. **Tester:** escribe los tests de la tarea a partir de los criterios de aceptación y la spec. Los corre: tienen que **fallar** (rojo).
2. **Dev** (backend o frontend): implementa hasta que los tests **pasen** (verde). **No modifica ni borra tests.** Si cree que un test está mal, lo informa.
3. **Revisor:** compara el cambio contra la spec y responde **APROBADO** o **RECHAZADO** con los motivos. Si rechaza, vuelve al dev.
4. Con el aprobado: **un commit por tarea** con el número de la tarea en el mensaje (por ejemplo, `T07: reservar vehículo`).
5. Marcar la tarea como hecha en `docs/tasks.md`.

Una tarea está terminada cuando pasan sus tests y el revisor la aprobó, no cuando el agente dice que terminó.

## Comandos

```bash
cd backend && npm install && npm test      # tests del backend
cd backend && npm run dev                  # API en http://localhost:3000
cd frontend && npm install && npm test     # tests del frontend
cd frontend && npm run dev                 # pantallas en http://localhost:5173
```

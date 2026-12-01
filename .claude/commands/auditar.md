---
description: Parte 0 — Auditoría completa del proyecto. Encuentra y anota fallas, sin corregir nada.
---

Hacé la **auditoría completa** del proyecto según `docs/testing/plan-de-trabajo.md` (sección "Qué se va a intentar romper"). **No corrijas nada todavía.**

1. Leé `docs/spec.md`, `docs/plan.md` y el código del backend y del frontend.
2. Recorré las diez áreas del plan. En cada una, intentá romper el sistema de verdad:
   - pedidos a la API con datos inválidos, sin token, con token de otro rol o con IDs ajenos;
   - textos con HTML y JavaScript;
   - pedidos simultáneos;
   - límites exactos de cada regla de negocio;
   - `npm audit` en `backend/` y `frontend/`;
   - búsqueda de secretos en el código y en el historial de Git (`git log -p`), sin mostrar su valor si encontrás alguno.

   Usá la base de datos de pruebas, nunca la de producción.
3. Anotá **cada falla confirmada** en `docs/testing/hallazgos.md` con el formato de la plantilla, completando **solo el ANTES**: fecha de detección (la de hoy), dónde se detectó, "Mejorar en", componente afectado (frontend, backend, base de datos o despliegue), área, "Porque", impacto, severidad, prioridad, pasos para reproducir, resultado esperado, resultado obtenido y evidencia (la respuesta, el mensaje o la salida real que obtuviste). Estado "Abierto". El DESPUÉS queda vacío hasta que se corrija. Numerá a continuación del último hallazgo, de mayor a menor gravedad. Si te falta un dato del ANTES, dejá `[COMPLETAR: qué falta]`; no lo inventes.
4. Lo que probaste y resistió, anotalo en la sección final "Probado sin fallas", con una línea por prueba.
5. Agregá también las **mejoras nuevas** que tengan sentido para este proyecto (ver "Mejoras nuevas" en el plan) como hallazgos de tipo "Mejora", después de todas las fallas.
6. Completá la tabla "Resumen", asigná cada hallazgo a una parte del plan con su fecha de muestra planificada, y agregá la fila del día en "Avance por fecha".
7. Al terminar, mostrame la tabla resumen y decime cuáles hallazgos sugerís llevar a la próxima clase.

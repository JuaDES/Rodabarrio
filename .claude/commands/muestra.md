---
description: Prepara el guion para mostrarle al profesor las mejoras hechas desde la última clase
---

Prepará la muestra para la clase de hoy.

1. Leé `docs/testing/hallazgos.md` y tomá los hallazgos en estado "Corregido" que todavía no tienen una fecha real en "Mostrado en clase el" (los que no tienen fecha o la tienen "planificada").
2. Corré `npm test` y confirmá que todo pasa. Si algo falla, avisame antes que nada.
3. Para cada hallazgo, armá un guion corto con su ANTES y su DESPUÉS:
   - qué fallaba y a qué afectaba, en una oración (ANTES: "Porque" e impacto);
   - cómo mostrar la falla: los pasos para reproducir, el resultado obtenido y la evidencia;
   - qué se corrigió, en qué archivos y en qué fecha (DESPUÉS);
   - qué test lo prueba y cómo correr solo ese test;
   - cómo mostrar que ahora funciona en la aplicación.
4. Armá un **resumen del avance** a partir de la tabla "Avance por fecha": cuántos hallazgos se detectaron y cuántos se corrigieron en cada fecha, y el acumulado (detectados, corregidos y verificados) hasta hoy. Si la tabla está desactualizada respecto de las fichas, actualizala con las fechas reales que figuran en ellas.
5. Agregá al final cuál sería la próxima mejora según el plan, por si el profesor pide otra.

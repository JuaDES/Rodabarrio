---
description: Registra la respuesta del profesor después de una muestra (ej. /profe pidió validar el teléfono)
argument-hint: lo que dijo el profesor
---

En la clase de hoy el profesor respondió: $ARGUMENTS

1. En `docs/testing/hallazgos.md`, en el SEGUIMIENTO de los hallazgos que se mostraron, completá "Mostrado en clase el" con la fecha real de hoy (reemplazando la "planificada") y "Respuesta del profesor". Si alguno no se pudo mostrar, anotalo y dejale una fecha planificada nueva.
2. Si aprobó lo que se mostró, uní cada rama mostrada a `main` (`git checkout main`, `git pull`, `git merge mejora/...`), corré `npm test` y hacé `git push` para que se publique. Pasá esos hallazgos a estado "Verificado" y actualizá "Avance por fecha". Avisame cuando Render y Netlify tengan que actualizarse.
3. Si pidió una mejora nueva, anotala como nuevo hallazgo de tipo "Pedido del profesor", con su ANTES (fecha de detección: hoy) y estado "Abierto", asignada a la Parte 11, y ponela **primera** en la cola, con una fecha de corrección "planificada" antes de la próxima clase.
4. Si dio el trabajo por terminado, preparame la actualización del informe (`docs/informe.md`, sección de pruebas de robustez) con todos los hallazgos corregidos, sus tests y lo probado sin fallas.
5. Decime qué conviene preparar para la próxima clase, según el tiempo disponible en el plan.

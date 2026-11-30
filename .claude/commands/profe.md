---
description: Registra la respuesta del profesor después de una muestra (ej. /profe pidió validar el teléfono)
argument-hint: lo que dijo el profesor
---

En la clase de hoy el profesor respondió: $ARGUMENTS

1. En `docs/testing/hallazgos.md`, completá "Mostrado en clase el" (fecha de hoy) y "Respuesta del profesor" en los hallazgos que se mostraron.
2. Si aprobó lo que se mostró, uní cada rama mostrada a `main` (`git checkout main`, `git pull`, `git merge mejora/...`), corré `npm test` y hacé `git push` para que se publique. Avisame cuando Render y Netlify tengan que actualizarse.
3. Si pidió una mejora nueva, anotala como nuevo hallazgo con estado "Pedido del profesor", asignada a la Parte 11, y ponela **primera** en la cola.
4. Si dio el trabajo por terminado, preparame la actualización del informe (`docs/informe.md`, sección de pruebas de robustez) con todos los hallazgos corregidos, sus tests y lo probado sin fallas.
5. Decime qué conviene preparar para la próxima clase, según el tiempo disponible en el plan.

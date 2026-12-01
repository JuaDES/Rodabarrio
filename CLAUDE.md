# Instrucciones para Claude Code

@AGENTS.md

## Etapa actual: testing y mejoras del Proyecto Final

El profesor pidió hacerle testing al proyecto: intentar romperlo para encontrar sus puntos débiles y corregirlos **por partes**, mostrando cada parte en clase. El profesor decide después de cada muestra si pide otra mejora o da el trabajo por terminado.

- El plan está en `docs/testing/plan-de-trabajo.md`.
- Los hallazgos y su estado están en `docs/testing/hallazgos.md`. **Es la memoria entre sesiones**: leelo siempre al empezar.

## Reglas de esta etapa

1. **Una o dos mejoras por parte, nunca más.** Si durante una corrección aparece otra falla, se anota en `hallazgos.md` como nuevo hallazgo y no se toca.
2. **Detectar antes de corregir.** Todo hallazgo se anota primero, con cómo reproducirlo, resultado obtenido y resultado esperado, en el formato ANTES / DESPUÉS de `docs/testing/hallazgos.md`: el ANTES al detectarlo y el DESPUÉS, con la fecha real, al corregirlo.
3. **Test primero.** Para cada corrección: escribir un test que reproduzca la falla y verificar que falla; después corregir el código hasta que pase. Al final, `npm test` completo tiene que pasar.
4. **Resultados reales.** En `hallazgos.md` y en el informe va solo lo que realmente se reprodujo y se ejecutó.
5. **No cambiar reglas de negocio** de `docs/spec.md` sin preguntarme. Si una corrección necesita una regla nueva, primero se propone y se agrega a la spec.
6. **Nunca leer ni mostrar el contenido de `.env`**, ni escribir secretos en el código.
7. **Git:** vos manejás Git desde la terminal, con mi cuenta de GitHub ya configurada. Al empezar cada parte creás la rama `mejora/Hxx-descripcion-corta`. Al terminarla hacés el commit (`Hxx: descripción`) y el `git push` de la rama. El merge a `main` (que publica en Render y Netlify) **solo cuando yo te diga que el profesor lo aprobó**. Antes de cada comando de Git, decime en una línea qué hace.
8. Explicame todo en castellano y con pasos concretos: no sé usar Git en profundidad.

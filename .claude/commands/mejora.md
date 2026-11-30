---
description: Corrige uno o dos hallazgos de docs/testing/hallazgos.md (ej. /mejora H03 H04)
argument-hint: H01 [H02]
---

Corregí **solo** estos hallazgos: $ARGUMENTS

1. Pasate a `main`, traé lo último (`git pull`) y creá la rama `mejora/Hxx-descripcion-corta`. Leé la entrada de los hallazgos en `docs/testing/hallazgos.md` y marcalos "En curso".
2. Reproducí la falla de verdad y confirmá que sigue pasando.
3. Proponé la corrección (qué archivos y por qué) **y esperá mi OK antes de editar**.
4. Con mi OK:
   - escribí primero el test que reproduce la falla y mostrame que falla;
   - corregí el código hasta que ese test pase;
   - corré `npm test` completo: tiene que pasar todo.
5. Si aparece otra falla en el camino, **no la corrijas**: anotala como nuevo hallazgo.
6. Completá en `hallazgos.md` la corrección, el test, el commit sugerido (`Hxx: descripción`) y el estado "Corregido".
7. Hacé el commit (`Hxx: descripción`) y el `git push -u origin` de la rama. **No hagas merge a `main`** hasta que el profesor lo apruebe.
8. Terminá con un resumen de 5 líneas para mostrarle al profesor: qué fallaba, cómo se reproduce, qué se cambió y qué test lo prueba.

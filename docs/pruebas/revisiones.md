# Revisiones del agente revisor

Las tres revisiones de abajo las hizo el agente **revisor** con las reglas de `.cursor/rules/revisor.mdc`, en una conversación nueva, sin el contexto de quien escribió el código y con acceso de solo lectura al proyecto. Se copian tal cual las devolvió (solo se les dio formato de Markdown).

## Primera revisión (T01 a T24) — RECHAZADO

**Informe del revisor: T01 a T24 (backend completo y frontend)**

Comparé backend/src, backend/migrations, backend/tests y frontend/src contra docs/spec.md (reglas RN01–RN34 e historias HU01–HU14) y docs/plan.md. Las reglas de negocio están bien implementadas: precio, horario en hora de Argentina, edad, RN19, RN23, RN24, RN30, RN32 y RN33. Las rutas aplican bien la autorización por rol, el SQL está parametrizado y no hay secretos en el código. Los errores 500 no muestran detalles internos y las respuestas no devuelven el hash. No encontré nada crítico ni de gravedad alta. Hay cinco hallazgos de gravedad media, y dos contradicen el plan de forma directa.

**1. Media: el vencimiento de reservas bloquea el vehículo antes que al usuario y puede trabar dos pedidos entre sí**

- **Dónde:** `backend/src/services/contexto.ts`, líneas 18–23. `vencerReservas` actualiza las reservas y los vehículos, y por eso los bloquea. Se llama antes de bloquear al usuario en `reservas.service.ts` (líneas 39–41 en `reservar`, 78–79 en `cancelar`) y en `viajes.service.ts` (líneas 25–26 en `retirar`).
- **Qué contradice:** el plan (sección 5) pide bloquear "la fila del usuario y la del vehículo (en ese orden, para evitar bloqueos mutuos)".
- **Escenario:** el vecino U tiene reservado B-001 hasta las 10:10:00.
  1. A las 10:09:59.9 manda "retirar" (pedido B). Su `vencerReservas` no vence nada, B bloquea a U y va a bloquear B-001.
  2. Unos milisegundos después, a las 10:10:00.1, U manda otro pedido (cancelar o reservar, pedido A).
  3. El `vencerReservas` de A vence la reserva y hace UPDATE de B-001, o sea que lo bloquea. Después A espera a U, que tiene B.
  4. B espera a B-001, que tiene A.
- **Resultado:** PostgreSQL detecta el bloqueo mutuo (40P01), aborta uno de los dos pedidos y el vecino recibe un 500 "Ocurrió un error inesperado".

**2. Media: las pruebas de concurrencia no prueban los bloqueos de filas**

- **Dónde:** `backend/src/db/db.ts`, líneas 48–58. Con PGlite, todas las transacciones se ponen en fila y se ejecutan de a una. `backend/tests/entorno.ts`, línea 25, usa PGlite cuando no existe `DATABASE_URL_TEST`.
- **Escenario:** los tests de dos pedidos simultáneos pasan siempre, aunque se borren todos los `FOR UPDATE`, porque las transacciones nunca se cruzan. Son estos:
  - `reservas.test.ts`, líneas 31–48 (RN16 y RN17);
  - `viajes.test.ts`, líneas 112–120 (RN24);
  - `operador.test.ts`, líneas 107–109 (RN32).
- **Consecuencia:** el criterio de T11 ("dos reservas simultáneas, una 201 y otra 409") queda cumplido en los papeles pero no probado. Para que sirvan, esas pruebas tienen que correr también contra PostgreSQL real (`DATABASE_URL_TEST`). El hallazgo 1, por ejemplo, solo puede aparecer ahí.

**3. Media: un identificador fuera de rango en la URL termina en error 500**

- **Dónde:** `backend/src/domain/validaciones.ts`, líneas 84–88. `idDeRuta` acepta cualquier entero positivo. El tope `ID_MAXIMO`, que sí se usa para los ids del body (línea 7), acá no se aplica.
- **Escenario:** un visitante sin sesión pide `GET /api/estaciones/3000000000`. La consulta de `estacionesRepo.porId` falla en PostgreSQL ("value out of range for type integer", 22003). `manejarErrores` responde 500 ERROR_INTERNO y escribe el error en el log, cuando debería responder 400 o 404. Pasa lo mismo en `/reservas/:id/cancelar`, `/viajes/:id/devolver`, `/operador/estaciones/:id` y `/operador/vehiculos/:id/...`.

**4. Media: el panel del operador recalcula RN23 con el límite escrito a mano**

- **Dónde:** `frontend/src/paginas/operador/PanelOperador.tsx`, línea 242: `d.deuda >= 3000` muestra la etiqueta "Bloqueado".
- **Qué contradice:** el plan (sección 1) dice que las pantallas "no recalculan reglas". El backend ya expone `limiteDeuda` y `superaLimiteDeuda` en `/api/yo`, pero `/api/operador/deudores` no los manda, y por eso el frontend repite la regla.
- **Escenario:** si el límite cambia en `domain/tipos.ts` (`LIMITE_DEUDA`), el operador ve "Bloqueado" en vecinos que el backend deja reservar, o al revés.

**5. Media: "Mi actividad" decide por su cuenta el vencimiento (RN18) y bloquea un retiro válido**

- **Dónde:** `frontend/src/paginas/MiActividad.tsx`, líneas 89–91. El botón "Retirar" se deshabilita cuando la cuenta regresiva local llega a 0 y la pantalla muestra "La reserva venció."
- **Escenario:** la spec (sección 6, RN18 y RN22) dice que, si la reserva vence y nadie más reservó el vehículo, el vecino lo puede retirar como disponible. Desde esta tarjeta no puede: el botón queda deshabilitado hasta la próxima recarga, que llega hasta 30 segundos después (línea 18), aunque el backend lo aceptaría.
- **Por qué importa:** la pantalla aplica una regla que es solo del backend, en contra del plan (sección 1).

**Fuera del alcance pedido:** T24 exige `docs/informe.md`, y ese archivo no existe en el proyecto. Además, `docs/tasks.md` tiene todas las tareas en "Pendiente".

**Veredicto: RECHAZADO**

Motivos:

- El hallazgo 1 contradice el orden de bloqueo que fija `plan.md` (sección 5) y puede hacer fallar dos pedidos del mismo vecino.
- Los hallazgos 4 y 5 contradicen `plan.md` (sección 1), porque el frontend recalcula reglas que viven en el backend.
- El hallazgo 3 deja que un dato de afuera sin validar produzca un 500.
- El hallazgo 2 hace que la parte más riesgosa (RN16, RN17, RN24 y RN32) no esté probada de verdad.

Ninguno es crítico y todos se arreglan con cambios chicos. Después de corregirlos y correr las pruebas de concurrencia contra PostgreSQL real, se puede volver a revisar.

## Segunda revisión (correcciones de los hallazgos 1, 3, 4 y 5) — APROBADO

Revisé solo los cambios indicados, con las reglas de revisor.mdc. No corrí los tests: los resultados (83/83 en el backend y 5/5 en el frontend) son los que me pasaron.

**Estado de cada hallazgo**

- **Hallazgo 1, orden de bloqueo: corregido.**
  - `backend/src/services/reservas.service.ts`: en `reservar` (líneas 41–43) y en `cancelar` (líneas 79–80) ahora se bloquea primero al usuario y después se llama a `vencerReservas`.
  - `backend/src/services/viajes.service.ts`: en `retirar` (líneas 26–28) pasa lo mismo.
  - El caso del primer informe ya no puede ocurrir: el pedido A ahora espera el bloqueo del usuario antes de tocar las reservas o los vehículos, así que los dos pedidos se ejecutan de a uno. Eso cumple el orden "usuario y después vehículo" de plan.md (sección 5).
  - Revisé las otras transacciones que llaman a `vencerReservas` (las consultas públicas, `/api/yo` y mantenimiento). Ninguna bloquea usuarios, así que no pueden formar un ciclo con estas. `devolver` no llama a `vencerReservas`.
- **Hallazgo 3, id fuera de rango: corregido.**
  - En `backend/src/domain/validaciones.ts`, línea 87, `idDeRuta` rechaza con 400 los id mayores a `ID_MAXIMO`.
  - Como todas las rutas con `:id` pasan por `idDeRuta`, el arreglo cubre todos los endpoints del primer informe.
  - Lo prueba el test de `backend/tests/estaciones.test.ts`, línea 41.
- **Hallazgo 4, límite de deuda en el panel: corregido.**
  - `operador.service.ts`, línea 113, calcula `bloqueado` con `LIMITE_DEUDA`, que ya está importado (línea 2).
  - `frontend/src/api/tipos.ts`, línea 118, declara el campo, y `PanelOperador.tsx`, línea 242, usa `d.bloqueado`.
  - En `frontend/src` ya no queda el 3000 escrito a mano.
  - El test de `operador.test.ts`, líneas 124–129, prueba el borde: $2999 no queda bloqueado y $3000 sí.
- **Hallazgo 5, retirar al llegar a 0: corregido.**
  - En `frontend/src/paginas/MiActividad.tsx`, el botón Retirar (línea 104) ya no se deshabilita.
  - Al llegar a 0, la pantalla vuelve a pedir `/api/yo` (líneas 80–84) y el backend decide si la reserva venció.
  - El efecto depende de `llegoACero`, así que se dispara una sola vez y no queda pidiendo `/api/yo` en bucle.
  - El texto de la línea 102 ahora coincide con el caso borde de la spec (RN18 y RN22).

**Hallazgos nuevos:** ninguno. Los cambios no contradicen ninguna RN, respetan las capas del plan (la regla queda en `services` y el frontend solo muestra lo que responde el backend) y no agregan secretos ni detalles internos en los mensajes de error.

**Hallazgo 2, concurrencia con PGlite: lo acepto como limitación documentada, no como motivo de rechazo.**

La lógica de bloqueo es correcta leyendo el código. Lo que falta es probarla en PostgreSQL real, y en esta computadora no hay uno disponible. Lo acepto con tres condiciones:

1. El informe tiene que decir explícitamente que las pruebas de concurrencia (RN16, RN17, RN24 y RN32) corrieron solo en PGlite. Ahí las transacciones se ejecutan de a una (`db.ts`, líneas 48–58), así que todavía no prueban los `FOR UPDATE`.
2. Correr esas pruebas contra Neon con `DATABASE_URL_TEST` tiene que quedar como paso obligatorio de T25, no opcional.
3. El resultado de esa corrida se agrega al informe.

Si en Neon falla alguna de esas pruebas, se reabren las tareas T11, T14, T15 o T19 según corresponda.

**Veredicto: APROBADO**

Motivos: los cuatro hallazgos corregidos quedaron bien resueltos y cada uno tiene su prueba o su cambio verificable en el código. El hallazgo 2 queda aceptado como limitación, con las condiciones de arriba. Según lo pedido, no se revisaron `docs/informe.md` ni `docs/tasks.md`.

## Tercera revisión (cambio en `config.ts` y condiciones del hallazgo 2) — APROBADO

Revisé el cambio en `backend/src/config.ts` y miré `docs/informe.md` y `docs/tasks.md` para ver si cumplen las tres condiciones del hallazgo 2. No corrí los tests: el resultado de 85/85 es el que me pasaron.

**1. Cambio en `config.ts`: correcto**

- La línea 24 hace que, en producción, la API no arranque si falta `DATABASE_URL`. Así Render ya no puede usar PGlite en un disco temporal y perder los datos en cada reinicio sin avisar.
- El error lo agarra `server.ts` (líneas 23–25), que muestra solo "Falta la variable DATABASE_URL." y corta el arranque. El mensaje no expone ningún secreto.
- Fuera de producción no cambia nada: sigue usando PGlite local, como dice el plan.
- El test de `backend/tests/dominio.test.ts` (líneas 105–111) cubre tres casos: falta `JWT_SECRET`, falta `DATABASE_URL`, y están las dos. La cadena de conexión que usa el test es ficticia (`postgresql://servidor/base`), no es un secreto.
- El cambio no contradice ninguna RN ni el plan (sección 5, sesión con JWT y base en Neon).

**2. Condiciones del hallazgo 2: las tres se cumplen**

- **Condición 1:** `docs/informe.md`, sección 5.3, dice explícitamente que las pruebas de concurrencia (RN16, RN17, RN24 y RN32) corrieron solo con PGlite. También explica que ahí las transacciones se ejecutan de a una, así que esas pruebas no prueban los `FOR UPDATE`.
- **Condición 2:** `docs/tasks.md` hace obligatoria para T25 la corrida de `npm test` con `DATABASE_URL_TEST` contra Neon. La tarea solo queda terminada cuando los 85 tests pasan ahí, y si falla una prueba de concurrencia se reabre T11, T14, T15 o T19.
- **Condición 3:** el informe ya tiene el lugar para el resultado de esa corrida (sección 7), y la sección 6 lo lista como pendiente.
- T01–T24 están marcadas como hechas y T25 como pendiente. Eso coincide con lo revisado.

**Recomendación para T25 (no cambia el veredicto):** `backend/tests/entorno.ts`, línea 22, ejecuta `DROP SCHEMA IF EXISTS public CASCADE` sobre la base de `DATABASE_URL_TEST`. Si el alumno la apunta por error a la base de producción, los tests borran todos los datos. `backend/.env.example` (línea 11) ya avisa "nunca la de producción", pero conviene repetirlo en el paso de la guía donde se crea esa variable.

**Veredicto: APROBADO.** El cambio en `config.ts` hace lo que dice, tiene su test y no agrega riesgos. La limitación del hallazgo 2 quedó documentada en el informe y convertida en condición obligatoria de T25.

> Recomendación aplicada: la guía (paso 4) advierte que `DATABASE_URL_TEST` tiene que ser la base `rodabarrio_test` y nunca la de producción.

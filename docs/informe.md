# RodaBarrio — Informe del proyecto

> Qué se construyó, con qué plan, en qué orden y por qué, y qué pruebas se hicieron con su resultado real. Todo lo que figura como "pasa" se ejecutó; lo que no se pudo probar está dicho en la sección 6.

## 1. El proyecto en pocas líneas

RodaBarrio es el sistema de préstamo de bicicletas y monopatines de la Asociación Vecinal Los Aromos: 4 estaciones, 12 vehículos, vecinos que reservan, retiran y devuelven, y un operador que administra. Lo que lo hace más que un ABM son sus reglas (34 en `spec.md`): horarios en hora de Argentina, edad mínima por tipo de vehículo, reservas de 10 minutos que vencen solas, bloqueo por dejar vencer reservas, cobro por fracción con recargo después de las 2 horas, límite de deuda, estaciones con anclajes limitados y, sobre todo, **qué pasa cuando dos vecinos quieren el mismo vehículo al mismo tiempo**.

## 2. Cómo se trabajó

Se siguió el proceso de desarrollo guiado por especificación del Módulo 4:

1. **Analista:** `idea.md` → `preguntas-abiertas.md` (20 preguntas, todas respondidas) → `decisiones.md` (23 decisiones) → `glosario.md` → `spec.md` (RN01–RN34, HU01–HU14 con criterios Dado/Cuando/Entonces, casos borde y "Pendientes: ninguno").
2. **Arquitecto:** `plan.md` y `tasks.md` (25 tareas ordenadas por dependencias). Mientras diseñaba aparecieron tres huecos en la spec; no los resolvió el arquitecto: volvieron al analista y se convirtieron en D21, D22 y D23.
3. **Tester, desarrolladores y revisor:** cada tarea con las reglas de `AGENTS.md` y de su archivo en `.cursor/rules/`.

Para que el informe sea honesto, tres aclaraciones sobre cómo se aplicó el ciclo de cada tarea:

- Todos los roles los cumplió una sola persona asistida por IA, cambiando de rol según la tarea y respetando las reglas de cada agente (por ejemplo, los tests de cada tarea se escribieron a partir de los criterios de la spec, no del código). La **revisión final sí la hizo un agente revisor independiente**, en una conversación nueva, sin acceso a cómo se escribió el código (sección 5.5).
- El ciclo rojo → verde **no quedó registrado tarea por tarea**: no hay evidencia guardada de cada test fallando antes de su código. Sí quedó registrado en las correcciones del final (sección 5.5), donde el test nuevo se corrió y falló antes del arreglo.
- El código se escribió antes de crear el repositorio, así que **el historial de Git no tiene un commit por tarea**: se sube en commits por bloques de tareas (ver `GUIA_PASO_A_PASO.pdf`, paso 7). Desde la publicación en adelante, cada cambio va en su propio commit.

## 3. El plan

El plan completo está en `docs/plan.md`; acá va lo esencial.

**Arquitectura.** Navegador → frontend React (Netlify) → API Express (Render) → PostgreSQL (Neon). El backend tiene tres capas: **rutas** (`routes/rutas.ts`, solo HTTP), **servicios** (`services/`, todas las reglas) y **repositorios** (`repositories/`, el único lugar con SQL, siempre parametrizado). Las reglas que se pueden calcular sin base (precio, horario, edad) son funciones puras en `domain/`. El frontend no recalcula reglas: muestra lo que responde la API.

**Base de datos.** Siete tablas: `usuarios`, `estaciones`, `vehiculos`, `tarifas`, `reservas`, `viajes` y `pagos`. Las reglas que no pueden fallar están también en la base: restricciones CHECK (capacidad de 1 a 50, códigos `B-###`/`M-###`, un vehículo en uso no tiene estación, montos positivos) y cuatro **índices únicos parciales** (una reserva activa por vehículo y por usuario, un viaje en curso por vehículo y por usuario). La deuda no se guarda: se calcula como viajes cobrados menos pagos.

**API.** 21 endpoints (públicos, de vecino y de operador) con errores en un formato único `{ error: { codigo, mensaje, detalle } }`. La tabla completa está en `plan.md`, sección 3, y cada uno está en la colección de Postman.

**Decisiones técnicas principales.**

| Decisión | Por qué |
|---|---|
| Transacción + `FOR UPDATE` sobre el usuario y después el vehículo, más índices únicos parciales | Dos pedidos simultáneos sobre el mismo vehículo o del mismo vecino se ejecutan de a uno; si algo fallara, la base rechaza el duplicado y el servicio lo traduce a 409. |
| Reloj inyectable | Las reglas dependen de la hora: en los tests se fija y se adelanta el reloj (un bloqueo de 24 horas se prueba en milisegundos). |
| Hora de Argentina con `Intl` | Render usa UTC: las 23:30 de Argentina ya son otro día en UTC. |
| Vencimiento perezoso de reservas | Render gratuito duerme el servidor: en vez de un proceso programado, las reservas vencidas se marcan al principio de cada operación. |
| Precio como función pura | Es la regla con más casos borde; así se prueban todos sin base. |
| Tests sobre PostgreSQL real (PGlite en memoria o Neon) | Los índices parciales y los CHECK solo se prueban en PostgreSQL de verdad. |

## 4. Orden de las tareas y por qué

Las 25 tareas de `tasks.md` están en 7 etapas. El orden sigue dos criterios que se vieron en clase: **primero lo que tiene más dependencias** (nada se puede probar sin la base y la sesión) y **la parte más difícil como prioridad** (reservas y viajes, donde está la concurrencia).

| Etapa | Tareas | Por qué en este lugar |
|---|---|---|
| 1. Base | T01 proyecto y tests, T02 esquema, T03 horario, T04 edad, T05 precio, T06 datos iniciales | Todo lo demás depende del proyecto, de la base y de la herramienta de tests. Horario, edad y precio van temprano porque son las reglas con más casos borde y, como funciones puras, se terminan sin depender de nada más. |
| 2. Usuarios | T07 registro y entrada, T08 sesión y roles | Casi todas las operaciones necesitan saber quién pide y con qué rol. |
| 3. Disponibilidad | T09 estaciones y tarifas, T10 vencimiento de reservas | Reservar necesita saber qué está disponible, y "disponible" depende de que las reservas vencidas se liberen (T10 antes que T11). |
| 4. Reservas | T11 reservar, T12 bloqueo por vencidas, T13 cancelar | **La parte más difícil**: concurrencia (RN16, RN17), horario, edad, deuda y bloqueo. Se hace apenas están sus dependencias, antes que lo más fácil, para encontrar los problemas temprano. |
| 5. Viajes | T14 retirar, T15 devolver, T16 mi actividad | Retirar usa la reserva (T11) y devolver usa el precio (T05) y la capacidad de las estaciones. Mi actividad muestra lo que generan las dos. |
| 6. Operador | T17 estado y estaciones, T18 vehículos y mantenimiento, T19 deudores y pagos, T20 tarifas | Administran lo que ya existe: mantenimiento cancela reservas (T11), los pagos bajan la deuda que generan los viajes (T15). |
| 7. Frontend y entrega | T21 base, T22 vecino, T23 operador, T24 Postman, README e informe, T25 publicación | Las pantallas se hacen sobre una API ya probada, así un error de pantalla no se confunde con un error de regla. La publicación va última porque necesita todo lo anterior y las cuentas del responsable. |

## 5. Pruebas y resultados reales

Las salidas completas están en `docs/pruebas/`: `tests-backend.txt`, `tests-frontend.txt`, `postman-newman.txt` y `revisiones.md`.

### 5.1 Tests automáticos del backend

Corrida del 14/11/2026 con `npm test` (Vitest 2.1.8 + Supertest, PostgreSQL en memoria con PGlite): **7 archivos, 85 tests, 85 pasan, 0 fallan.** Además, `npm run typecheck` sin errores y `npm run build` sin errores.

| Archivo | Tareas | Tests | Qué prueba |
|---|---|---|---|
| `dominio.test.ts` | T03, T04, T05 + mensajes y configuración | 14 | Horarios en los bordes (6:59, 7:00, 21:20, 21:21, 21:30, 21:31 y las 23:30 de Argentina), edad (día anterior al cumpleaños, el día, 29 de febrero), precio (15:00 y 15:01, 120:00 y 120:01, 1:59 en la misma estación y en otra, $5000 por 130 minutos de monopatín), los mensajes de validación y que en producción la API no arranque sin `JWT_SECRET` ni `DATABASE_URL`. |
| `esquema.test.ts` | T02, T06 | 8 | Que la base rechace lo prohibido (dos reservas activas del mismo vehículo, vehículo en uso con estación, capacidad 0 o 51, pago de $0, código mal formado), migraciones idempotentes, datos iniciales y operador inicial creado una sola vez. |
| `auth.test.ts` | T07, T08 | 10 | Registro (edad mínima, email repetido, datos inválidos, sin devolver la contraseña), entrada, sesión, rol vecino contra rutas de operador (403). |
| `estaciones.test.ts` | T01, T09, T10 | 5 | Salud de la API y ruta inexistente, estaciones sin sesión, disponibilidad por tipo, vencimiento de una reserva (el vehículo vuelve a estar disponible), id inválido o fuera de rango (400). |
| `reservas.test.ts` | T11, T12, T13 | 14 | Reservar en horario y fuera de horario, edad para monopatín, deuda, una reserva por vecino, **dos reservas simultáneas del mismo vehículo**, bloqueo de 24 horas por 3 vencidas en 7 días, cancelar. |
| `viajes.test.ts` | T14, T15, T16 | 19 | Retirar con y sin reserva, horario de retiro, devolver con cobro por fracción y recargo, sin cargo por menos de 2 minutos en la misma estación, falla informada, estación llena con estaciones alternativas, **dos devoluciones simultáneas al último anclaje**, mi actividad e historial. |
| `operador.test.ts` | T17 a T20 | 15 | Estado del sistema, crear estación, capacidad, alta de vehículos, mantenimiento (cancela la reserva), reactivar, deudores y su bloqueo, pagos (incluidos **dos pagos simultáneos**), tarifas. |

### 5.2 Tests automáticos del frontend

`npm test` (Vitest): **1 archivo, 5 tests, 5 pasan.** Prueban el formato de pesos, fechas y horas en hora de Argentina, la cuenta regresiva y cómo se leen los errores de la API. `npm run build` (que incluye la verificación de TypeScript) sin errores.

### 5.3 Pruebas de concurrencia en PostgreSQL real (Neon)

Durante el desarrollo, las pruebas de pedidos simultáneos (RN16 y RN17 en `reservas.test.ts`, RN24 en `viajes.test.ts`, RN32 en `operador.test.ts`) **corrieron solo con PGlite**. PGlite tiene una sola conexión, así que las transacciones se ejecutan de a una (`backend/src/db/db.ts`): ahí esas pruebas comprueban que el segundo pedido recibe 409, pero **no prueban los bloqueos `FOR UPDATE`**, porque las transacciones nunca llegan a cruzarse. En la computadora de desarrollo no había PostgreSQL ni una cuenta de Neon para probarlo.

Por eso, correr los tests contra la base de prueba de Neon (`DATABASE_URL_TEST`) quedó como parte obligatoria de T25. Con Neon la API usa un pool de conexiones de `pg`, y los pedidos simultáneos de esas pruebas llegan por conexiones distintas: ahí sí se cruzan las transacciones y entran en juego los bloqueos.

**Resultado:** el 15/11/2026, el responsable del proyecto corrió `npm test` con `DATABASE_URL_TEST` apuntando a la base `rodabarrio_test` de Neon: **85 tests, 85 pasan, 0 fallan**, incluidas las cuatro pruebas de concurrencia. Ninguna tarea se reabrió. La salida de esa corrida no se guardó en `docs/pruebas/`; el dato es el que registró el responsable en la sección 7.

### 5.4 Pruebas de la API con Postman

La colección `postman/RodaBarrio.postman_collection.json` tiene **35 pedidos** en tres carpetas (públicos, vecino, operador) y cada uno verifica el código de respuesta y, cuando corresponde, el contenido. Se corrió completa con Newman (el ejecutor de Postman por línea de comandos) contra la API local el 14/11/2026 a las 7:53: **35 pedidos, 53 verificaciones, 0 fallas.**

| Carpeta | Pedidos | Casos de error incluidos |
|---|---|---|
| 1. Públicos | 12 | Registro con datos inválidos (400 con errores por campo), menor de 14 años (400), clave incorrecta (401), estación inexistente (404), id fuera de rango (400). |
| 2. Vecino | 10 | Sin sesión (401), vecino en ruta de operador (403), reservar teniendo una reserva (409), devolver un viaje terminado (409). |
| 3. Operador | 13 | Estación con datos inválidos (400), código de vehículo repetido (409), pago mayor a la deuda (409), tarifa de un tipo inexistente (404). |

### 5.5 Revisión independiente y correcciones

Un agente revisor, con las reglas de `.cursor/rules/revisor.mdc` y sin el contexto de quien escribió el código, revisó T01 a T24 contra la spec y el plan. Sus tres informes completos están en `docs/pruebas/revisiones.md`.

- **Primera revisión: RECHAZADO**, con cinco hallazgos de gravedad media y ninguno crítico:
  1. El vencimiento de reservas modificaba vehículos antes de bloquear al usuario: contradecía el orden de bloqueo del plan y, en PostgreSQL real, dos pedidos del mismo vecino podían trabarse entre sí.
  2. Las pruebas de concurrencia no prueban los bloqueos (sección 5.3).
  3. Un id enorme en la URL (`/api/estaciones/3000000000`) terminaba en error 500.
  4. El panel del operador repetía el límite de deuda de $3000 escrito a mano.
  5. "Mi actividad" deshabilitaba Retirar cuando la cuenta regresiva local llegaba a 0, aunque el backend lo habría permitido.
- **Correcciones:**
  - En el 1 se cambió el orden en `reservar`, `cancelar` y `retirar`.
  - En el 3 y el 4 primero se escribió el test y después el código. El test del 4 se corrió antes del arreglo y **falló** (`bloqueado` venía `undefined`); el del 3 se agregó cuando el arreglo ya estaba hecho, así que no se lo vio fallar.
  - En el 5, la pantalla ahora le pregunta al backend al llegar a 0.
- **Segunda revisión: APROBADO.** El hallazgo 2 quedó aceptado como limitación documentada, con la condición de correr las pruebas en Neon como parte de T25. La condición se cumplió: 85 de 85 tests pasan en Neon (sección 5.3).
- **Tercera revisión: APROBADO**, sin hallazgos. Revisó el cambio de `config.ts` (sección 5.7) y confirmó que este informe y `tasks.md` cumplen las condiciones del hallazgo 2. Recomendó advertir en la guía que `DATABASE_URL_TEST` nunca apunte a la base de producción, porque los tests borran las tablas: la advertencia se agregó.

### 5.6 Prueba en el navegador (escritorio y celular)

Con la API local y el frontend compilado (`vite preview`), se recorrieron todos los flujos en un navegador real, el 14/11/2026 entre las 7:30 y las 7:45. Los datos son de ejemplo e inventados (Lucía Fernández, Tomás Gómez de 15 años, Martina Ruiz).

| Flujo | Resultado |
|---|---|
| Ver estaciones y tarifas sin sesión | Correcto. |
| Registro con errores (email inválido, contraseña corta, sin fecha) | Muestra el error de cada campo. |
| Registro de alguien de 12 años | "Para registrarte tenés que tener al menos 14 años." |
| Tomás (15) intenta reservar un monopatín | "Para usar monopatines tenés que tener al menos 16 años." |
| Reservar una bicicleta | Mi actividad muestra la reserva con la cuenta regresiva. |
| Retirar la reservada, devolver en una estación llena | "Club Social no tiene anclajes libres. Elegí otra estación." más la lista de estaciones con lugar. |
| Devolver en otra estación con falla | Cobra $300, suma la deuda; el historial marca "Falla informada" y el vehículo pasa a mantenimiento. |
| Devolver en la misma estación antes de 2 minutos | "Sin cargo". |
| Entrar a `/operador` sin sesión | Redirige a Entrar. |
| Operador: reactivar, capacidad (menor a los ocupados: rechazada; válida: guardada), alta de vehículo (código inválido: rechazado; `b-009`: guardado como B-009), estación nueva (vacía: rechazada; válida: creada), pago mayor a la deuda (rechazado) y pago parcial, tarifa de $300 a $350 y de vuelta | Todo correcto. |
| Ancho de celular (375 px) en todas las pantallas | Nada se sale del ancho; las tablas del operador se desplazan hacia el costado dentro de su recuadro. |

**Errores encontrados en esta prueba y corregidos:**

1. Después de un error al devolver, el desplegable seguía mostrando los anclajes libres viejos. Ahora se vuelven a pedir las estaciones.
2. Después de registrar un pago, el campo de monto quedaba vacío en lugar de proponer la deuda nueva.
3. El mensaje "La dirección es obligatorio" no concordaba en género. Ahora dice "Completá la dirección (hasta 120 caracteres)."
4. Sin estación elegida, el mensaje era "La estación tiene que ser un número entero entre 1 y 2147483647". Ahora dice "Indicá la estación."

Los mensajes 3 y 4 tienen tests (`dominio.test.ts`).

### 5.7 Otros errores encontrados durante el desarrollo

- Un test de `viajes.test.ts` (viaje de 10:00 a 23:00, RN09 y RN23) esperaba 13 fracciones. Al revisar el cálculo, el error estaba en el test, no en el código: 13 horas son 52 fracciones (8 sin recargo y 44 con recargo, $3500 de deuda previa más $2400 más $26 400). La expectativa la corrigió el rol de tester (el desarrollador no modifica tests, según `AGENTS.md`).
- **Simulación del despliegue en Render.** En una copia limpia del backend se repitió lo que va a hacer Render: `npm install --include=dev && npm run build` con `NODE_ENV=production`, y después `npm start`. Compiló y arrancó. Sin `JWT_SECRET` se negó a arrancar ("Falta la variable JWT_SECRET."), como estaba previsto. Con CORS configurado para una sola dirección, un pedido desde otro origen no recibió permiso y uno desde la dirección configurada sí. Pero apareció un riesgo: sin `DATABASE_URL`, la API arrancaba igual con la base local temporal, y en Render eso borraría los datos en cada reinicio sin avisar. Se agregó un test que falló y después el cambio en `config.ts`: en producción, sin `DATABASE_URL` la API no arranca.

### 5.8 Secretos

Se buscó en todo el repositorio (sin `node_modules`, `dist` ni la base local):

- cadenas de conexión;
- contraseñas y claves con valor;
- tokens JWT;
- claves de servicios.

**No apareció ninguno.**

- Los `.env.example` no tienen valores reales.
- El `.gitignore` excluye `.env`, `node_modules`, `dist` y la base local.
- Los únicos textos parecidos a claves son datos de prueba de los tests, que solo existen en la base en memoria (por ejemplo, la clave del operador de prueba en `tests/entorno.ts`).
- En producción, la API no arranca si falta `JWT_SECRET`.

## 6. Lo que no se pudo probar

- En el navegador **no** se probaron el límite de deuda de $3000, el bloqueo por 3 reservas vencidas ni el vencimiento real de una reserva a los 10 minutos: hacerlos de verdad lleva horas de uso. Están cubiertos por los tests automáticos, que adelantan el reloj.

## 7. Publicación

La aplicación quedó publicada el 15/11/2026: frontend en Netlify, API en Render y base en Neon, con CORS limitado a la dirección de Netlify. Ese mismo día, el responsable del proyecto probó el recorrido principal desde internet.

| Dato | Valor |
|---|---|
| Aplicación (Netlify) | https://rodabarrio.netlify.app |
| API (Render) | https://rodabarrio-api.onrender.com |
| Fecha de la prueba del recorrido publicado | 15/11/2026 |
| Tests del backend contra la base de prueba de Neon (`npm test` con `DATABASE_URL_TEST`) | 85 pasan, 0 fallan |

## 8. Mejoras después de la entrega

Después de la entrega, el proyecto se sometió a una auditoría para "destruirlo": se intentó romper en diez áreas (permisos, validación, inyección, ingreso, reglas, concurrencia, errores, experiencia de uso, celular y accesibilidad, dependencias). Cada falla confirmada se anotó como hallazgo (H01, H02…) en `docs/mejoras.md`, con cómo reproducirla y su resultado real, y se corrige por partes: primero un test que falla, después la corrección, y al final todos los tests.

| Entrega | Hallazgos corregidos | Tests del backend | Tests del frontend |
|---|---|---|---|
| Día 1 | H01 (límite de intentos de ingreso, regla nueva RN35) | 90 de 90 | 5 de 5 |
| Día 1-2 | H02 (dependencias sin vulnerabilidades conocidas: `npm audit` en 0), H03 (contraseña de hasta 72 bytes, RN01 ampliada), H04 (confirmación antes de registrar un pago) | 94 de 94 | 8 de 8 |
| Día 2-3 | H05 (cabeceras de seguridad en la API y en Netlify), H06 (límite de cuentas nuevas por conexión, regla nueva RN36), H07 (el tiempo de respuesta ya no revela qué emails tienen cuenta) | 99 de 99 | 11 de 11 |
| Día 3-4 | H08 ("Salir" cierra la sesión en el servidor, regla nueva RN37), H09 (sesión vencida: se cierra sola, avisa y vuelve a la pantalla), H10 (aviso cuando el servidor está despertando) | 103 de 103 | 18 de 18 |
| Día 4-5 | H11 (fecha de nacimiento de hasta 120 años), H12 (confirmación antes de cancelar una reserva), H13 (título de pestaña por pantalla), H14 (el historial avisa si muestra solo los últimos 100), H15 (ícono propio) | 106 de 106 | 29 de 29 |
| Rama de H19 (14/12) | H19 (el límite de cuentas nuevas de RN36 se aplica en Render: delante de la API hay tres intermediarios, así que `trust proxy` = 3 en producción) | 109 de 109 | Sin cambios en el frontend |

El detalle de cada hallazgo, lo que se probó y resistió, y lo que queda pendiente está en `docs/mejoras.md`. Las salidas de la última corrida están en `docs/pruebas/tests-backend-mejoras.txt`, `docs/pruebas/tests-frontend-mejoras.txt` y `docs/pruebas/npm-audit.txt`.

# RodaBarrio — Registro de hallazgos y mejoras

> Después de la entrega del proyecto, la consigna fue "destruirlo": intentar romperlo por todos lados para encontrar sus puntos débiles, anotarlos y corregirlos **por partes**, mostrando cada parte en clase. Este archivo es el registro: cada hallazgo se anota primero (qué mejorar y por qué, cómo reproducirlo) y después, cuando se corrige, se completa la corrección y el test que la prueba.
>
> Reglas de trabajo: cada falla se **reproduce de verdad** antes de anotarla; para cada corrección se escribe primero un **test que falla** y después se corrige el código hasta que pasa; al final de cada parte pasan **todos** los tests. Si una corrección necesita una regla de negocio nueva, se agrega a `docs/spec.md` y se aclara acá.

## Cómo se buscaron las fallas

Se probaron diez áreas, con pedidos reales a la API (en una base local descartable y, para las cabeceras, contra la versión publicada) y con la aplicación abierta en un navegador:

1. Permisos y datos ajenos (tokens adulterados, reservas de otro vecino).
2. Validación de datos (textos enormes, tipos equivocados, JSON roto, fechas raras).
3. Inyección de HTML/JavaScript y de SQL.
4. Ingreso y contraseñas (fuerza bruta, contraseñas largas, cierre de sesión).
5. Reglas de negocio en sus límites (ya cubiertas por los 85 tests del proyecto).
6. Concurrencia (doble clic, pedidos simultáneos).
7. Errores y servidor caído o lento.
8. Experiencia de uso (confirmaciones, sesión vencida).
9. Celular y accesibilidad (pantallas de 360 px, títulos).
10. Seguridad de las dependencias (`npm audit`) y cabeceras de seguridad.

**Gravedad:** *Crítica* = permite saltear la seguridad o las reglas; *Alta* = deja datos inconsistentes o expone a un ataque conocido; *Media* = error mal manejado o riesgo acotado; *Baja* = detalle.

## Resumen

| ID | Hallazgo | Área | Gravedad | Entrega | Estado |
|---|---|---|---|---|---|
| H01 | Se pueden probar contraseñas sin límite (fuerza bruta) | Ingreso | Crítica | Día 1 | **Corregido** |
| H02 | Dependencias con vulnerabilidades conocidas | Dependencias | Alta | Día 1-2 | **Corregido** |
| H03 | Con contraseñas de más de 72 bytes, otra contraseña también entra | Ingreso | Alta | Día 1-2 | **Corregido** |
| H04 | Registrar un pago no pide confirmación y no se puede deshacer | Experiencia de uso | Alta | Día 1-2 | **Corregido** |
| H05 | Faltan las cabeceras de seguridad (frontend y API) | Seguridad | Media | Día 2-3 | **Corregido** |
| H06 | Se pueden crear cuentas sin límite | Ingreso | Media | Día 2-3 | **Corregido** |
| H07 | El tiempo de respuesta revela qué emails tienen cuenta | Ingreso | Media | Día 2-3 | **Corregido** |
| H08 | "Salir" no cierra la sesión en el servidor | Ingreso | Media | Día 3-4 | **Corregido** |
| H09 | Con la sesión vencida, la pantalla sigue mostrando al usuario adentro | Experiencia de uso | Media | Día 3-4 | **Corregido** |
| H10 | Con el servidor dormido, solo dice "Cargando…" sin explicar | Errores | Media | Día 3-4 | **Corregido** |
| H11 | Se acepta una fecha de nacimiento imposible (1800) | Validación | Baja | Día 4-5 | **Corregido** |
| H12 | Cancelar una reserva no pide confirmación | Experiencia de uso | Baja | Día 4-5 | **Corregido** |
| H13 | El título de la pestaña es siempre el mismo | Accesibilidad | Baja | Día 4-5 | **Corregido** |
| H14 | El historial muestra 100 viajes como máximo y no avisa | Experiencia de uso | Baja | Día 4-5 | **Corregido** |
| H15 | La aplicación no tiene ícono de pestaña | Experiencia de uso | Baja | Día 4-5 | **Corregido** |

## Hallazgos

### H01 — Se pueden probar contraseñas sin límite (fuerza bruta)

- **Mejorar en:** el ingreso (`POST /api/auth/entrada`).
- **Porque:** no hay ningún límite de intentos. Un programa puede probar miles de contraseñas contra la cuenta de un vecino o del operador hasta adivinarla.
- **Cómo reproducirlo:** registrar una cuenta y mandar 60 contraseñas equivocadas seguidas; después, la correcta.
  - Resultado obtenido: las 60 respuestas fueron `401` (en 4,3 segundos) y la correcta entró igual (`200`).
  - Resultado esperado: después de unos pocos intentos fallidos, la cuenta se bloquea por un tiempo.
- **Gravedad:** Crítica. **Entrega:** Día 1. **Estado:** Corregido.
- **Corrección:** regla nueva **RN35**: con 5 contraseñas equivocadas para un mismo email en 15 minutos, ese email queda bloqueado 15 minutos, aunque después se escriba la correcta. Un ingreso correcto reinicia la cuenta. Vale también para emails sin cuenta, para no revelar cuáles existen. Responde `429 DEMASIADOS_INTENTOS` con el mensaje "Demasiados intentos fallidos. Por seguridad, esperá 15 minutos antes de volver a intentar."
  - Archivos: `backend/src/domain/limitador.ts` (nuevo: cuenta intentos por clave en una ventana de tiempo), `backend/src/services/auth.service.ts`, `backend/src/domain/tipos.ts`, `backend/src/domain/errores.ts`; `docs/spec.md` (RN35 y criterio en HU02), `docs/plan.md`.
  - El conteo se guarda en la memoria del servidor: si el servidor se reinicia, se reinicia el conteo. Alcanza para frenar la fuerza bruta.
- **Test que lo prueba:** `backend/tests/seguridad.test.ts`, bloque "H01 — Límite de intentos de ingreso (RN35)" (5 tests). Antes de la corrección, 3 de esos 5 fallaron; después pasaron todos. Suite completa: 90 de 90.

### H02 — Dependencias con vulnerabilidades conocidas

- **Mejorar en:** las librerías del backend y del frontend.
- **Porque:** `npm audit` informa vulnerabilidades publicadas. Las que llegan a producción: `express` 4.21.2 (a través de `body-parser`, `path-to-regexp` y `qs`, ataques de denegación de servicio) y `react-router-dom` 6.30.1 (redirecciones abiertas que pueden terminar en XSS). Las demás son herramientas de desarrollo (`vitest`, `vite`, `tsx`, `esbuild`).
- **Cómo reproducirlo:** `npm audit` en `backend` y en `frontend`.
  - Resultado obtenido: backend, 11 vulnerabilidades (2 críticas, 4 altas, 5 moderadas); frontend, 8 (2 críticas, 4 altas, 2 moderadas).
  - Resultado esperado: sin vulnerabilidades conocidas en lo que corre en producción.
- **Gravedad:** Alta. **Entrega:** Día 1-2. **Estado:** Corregido.
- **Corrección:** se actualizaron las librerías afectadas a versiones exactas que ya traen los arreglos. Para cada una se eligió la versión más chica que resuelve todos los avisos y que ya llevaba varias semanas publicada (las recién salidas todavía no tienen uso suficiente).

  Tabla: Librerías actualizadas en H02

  | Librería | Dónde | Antes | Después | Se usa en |
  |---|---|---|---|---|
  | `express` | backend | 4.21.2 | 4.22.3 | Producción |
  | `tsx` | backend | 4.19.2 | 4.23.15 | Desarrollo |
  | `vitest` | backend y frontend | 2.1.8 | 4.1.12 | Desarrollo (tests) |
  | `react-router-dom` | frontend | 6.30.1 | 7.18.5 | Producción |
  | `vite` | frontend | 5.4.11 | 6.4.6 | Desarrollo y compilación |

  - `react-router-dom` cambió de versión mayor (6 a 7). La aplicación usa solo `BrowserRouter`, `Routes`, `Route`, `Link`, `NavLink`, `Navigate`, `useNavigate` y `useParams`, que en la versión 7 funcionan igual, así que no hubo que cambiar código.
  - Archivos: `backend/package.json`, `backend/package-lock.json`, `frontend/package.json`, `frontend/package-lock.json`. No se tocó código de la aplicación.
- **Cómo se comprobó:** como no es un cambio de comportamiento, no lleva un test nuevo; se comprobó así:
  - `npm audit`, después: backend **0 vulnerabilidades**; frontend **0 vulnerabilidades** (salida en `docs/pruebas/npm-audit.txt`).
  - Tests: backend 90 de 90, frontend 5 de 5; `npm run typecheck` y `npm run build` sin errores en los dos.
  - Navegación en el navegador con la versión compilada: inicio, estaciones, detalle de una estación, entrar, historial, panel del operador, ruta protegida (una vecina que abre `/operador` vuelve a estaciones) y ruta inexistente ("Página no encontrada"). Todo respondió igual que antes.

### H03 — Con contraseñas de más de 72 bytes, otra contraseña también entra

- **Mejorar en:** el registro y el ingreso.
- **Porque:** bcrypt solo mira los primeros 72 **bytes** de la contraseña, pero la validación cuenta **caracteres**. Una letra con tilde o una ñ ocupa 2 bytes, así que una contraseña de 40 caracteres puede pasar de 72 bytes, y todo lo que viene después se ignora.
- **Cómo reproducirlo:** registrarse con 36 "ñ" seguidas de "AAAA" (40 caracteres, 76 bytes) y entrar con 36 "ñ" seguidas de "ZZZZ".
  - Resultado obtenido: el registro se acepta (`201`) y **la otra contraseña entra** (`200`).
  - Resultado esperado: solo entra la contraseña exacta.
- **Gravedad:** Alta. **Entrega:** Día 1-2. **Estado:** Corregido.
- **Corrección:** se amplió **RN01**: la contraseña puede ocupar **hasta 72 bytes** (se cuentan bytes, no caracteres).
  - En el registro, una contraseña de más de 72 bytes se rechaza con el mensaje "La contraseña es demasiado larga: puede tener hasta 72 caracteres comunes (las letras con tilde, la ñ y los emojis ocupan 2 o más)." El formulario ahora dice "Contraseña (de 8 a 72 caracteres)".
  - En el ingreso, una contraseña de más de 72 bytes nunca se compara: responde "Email o contraseña incorrectos." y cuenta como intento fallido (RN35).
  - El operador inicial tampoco se crea con una contraseña así: el servidor avisa que `INITIAL_OPERADOR_PASSWORD` puede tener hasta 72 bytes.
  - Archivos: `backend/src/domain/tipos.ts` (`passwordDemasiadoLarga`), `backend/src/services/auth.service.ts`, `frontend/src/paginas/Registro.tsx` (texto del campo); `docs/spec.md` (RN01 y criterios en HU01 y HU02), `docs/plan.md`.
  - Efecto sobre cuentas anteriores: una cuenta creada antes con una contraseña de más de 72 bytes ya no puede entrar con ella. Para llegar a eso hacía falta una contraseña de más de 72 bytes con letras de 2 bytes (antes se cortaba en 72 caracteres), así que en la práctica no debería haber ninguna.
- **Test que lo prueba:** `backend/tests/seguridad.test.ts`, bloque "H03 — Contraseñas de más de 72 bytes (RN01)" (4 tests). Antes de la corrección, 3 de esos 4 fallaron (el registro dio `201` en vez de `400`, la contraseña más larga entró con `200` y el operador se creó igual); después pasaron todos. Suite completa: 94 de 94.
- **Comprobado a mano** con la misma prueba de la auditoría, en la API local: registrarse con 36 "ñ" + "AAAA" ahora da `400` con el mensaje; con 36 "ñ" (72 bytes justos) da `201`; entrar con 36 "ñ" + "ZZZZ" da `401` y con la exacta, `200`.

### H04 — Registrar un pago no pide confirmación y no se puede deshacer

- **Mejorar en:** el panel del operador, pestaña "Deudores y pagos".
- **Porque:** el campo de monto viene con la deuda completa y un solo clic en "Registrar pago" la deja en cero. Si el operador se equivoca de vecino o de monto, no hay forma de deshacerlo: la deuda queda mal.
- **Cómo reproducirlo:** entrar como operador, abrir "Deudores y pagos" y tocar "Registrar pago" en cualquier vecino.
  - Resultado obtenido: el pago se registra en el acto ("Pago registrado para … Deuda nueva: $0."), sin ninguna pregunta.
  - Resultado esperado: antes de registrar, la aplicación muestra el vecino, el monto y la deuda que queda, y pide confirmar.
- **Gravedad:** Alta. **Entrega:** Día 1-2. **Estado:** Corregido.
- **Corrección:** al tocar "Registrar pago" aparece, debajo del vecino, un recuadro "¿Registrar un pago de $… para … (email)?" con la deuda actual, la deuda que queda y el aviso "Un pago registrado no se puede deshacer." El pago se manda recién con **"Sí, registrar pago"**; con **"Volver"** no se registra nada y el monto escrito queda como estaba. Si se cambia el monto con el recuadro abierto, el recuadro se cierra y hay que volver a confirmar. Un monto mayor que la deuda no pide confirmación: lo rechaza la API como antes ("El pago no puede superar la deuda ($…)."), sin registrar nada; un monto de 0 o con decimales lo sigue frenando el propio formulario.
  - Es un cambio de pantalla: la regla RN32 no cambió. Se agregó un criterio de aceptación en HU13 (`docs/spec.md`).
  - Archivos: `frontend/src/paginas/operador/PanelOperador.tsx` (`Deudores`, ahora exportado para poder probarlo), `frontend/src/estilos.css` (estilo `.confirmacion`).
  - **Librerías nuevas (solo para tests, no llegan a la aplicación publicada):** `jsdom` 30.1.3, que simula un navegador dentro de Node para que Vitest pueda dibujar una pantalla; `@testing-library/react` 16.3.3 y `@testing-library/dom` 10.4.2, que dibujan el componente y lo usan como una persona (buscan botones por su texto y los tocan). Hasta ahora los tests del frontend solo probaban funciones; para probar que una pantalla pide confirmación hace falta dibujarla. `npm audit` sigue en 0.
- **Test que lo prueba:** `frontend/src/paginas/operador/Deudores.test.tsx`, "H04 — Registrar un pago pide confirmación (HU13)" (3 tests, con la API reemplazada por una de prueba): el recuadro muestra vecino, monto, deuda actual y deuda que queda sin registrar nada; "Sí, registrar pago" registra una sola vez; "Volver" no registra. Antes de la corrección fallaron los 3 (no existía el recuadro); después pasaron. Frontend: 8 de 8.
- **Comprobado a mano** en el navegador con la API local: una vecina con $300 de deuda, monto $200 → recuadro con "Deuda actual: $300. Deuda que queda: $100." → "Sí, registrar pago" → "Pago registrado para … Deuda nueva: $100." Con $500 (más que la deuda) no apareció el recuadro y la API respondió `409` "El pago no puede superar la deuda ($100).".

### H05 — Faltan las cabeceras de seguridad (frontend y API)

- **Mejorar en:** la configuración de Netlify (frontend) y la API.
- **Porque:** la versión publicada no manda `X-Frame-Options` ni `Content-Security-Policy`, así que otra página puede mostrarla dentro de un marco y engañar al usuario para que toque botones (clickjacking). Tampoco manda `X-Content-Type-Options` ni `Referrer-Policy`.
- **Cómo reproducirlo:** pedir las cabeceras de `https://rodabarrio.netlify.app` y de `https://rodabarrio-api.onrender.com/api/salud`.
  - Resultado obtenido: Netlify solo manda `Strict-Transport-Security`; la API, ninguna de seguridad.
  - Resultado esperado: las cabeceras básicas presentes en las dos.
- **Gravedad:** Media. **Entrega:** Día 2-3. **Estado:** Corregido.
- **Corrección:**
  - **API:** un intermediario nuevo (`backend/src/http/cabeceras.ts`) agrega a **todas** las respuestas, también a los errores: `X-Content-Type-Options: nosniff`, `X-Frame-Options: DENY`, `Referrer-Policy: no-referrer`, `Content-Security-Policy: default-src 'none'; frame-ancestors 'none'` (la API solo devuelve datos, así que no necesita cargar nada) y `Cache-Control: no-store` (para que los datos personales no queden guardados en la caché, por ejemplo en una computadora compartida).
  - **Frontend:** archivo nuevo `frontend/public/_headers`, que Netlify lee al publicar. Manda `X-Frame-Options: DENY`, `X-Content-Type-Options: nosniff`, `Referrer-Policy: strict-origin-when-cross-origin`, `Permissions-Policy` (sin cámara, micrófono, ubicación ni pagos) y una `Content-Security-Policy` que solo permite scripts, estilos e imágenes propios, pedidos solo a la propia página y a `https://rodabarrio-api.onrender.com`, y ningún marco.
  - No se usó la librería `helmet`: son cinco cabeceras fijas y escribirlas a mano deja claro qué hace cada una (decisión anotada en `docs/plan.md`).
- **Tests que lo prueban:**
  - `backend/tests/seguridad.test.ts`, "H05 — Cabeceras de seguridad de la API": pide una ruta normal, una inexistente y un JSON roto, y revisa las cinco cabeceras en las tres respuestas. Antes de la corrección falló; después pasó.
  - `frontend/src/cabeceras.test.ts` (3 tests): lee `public/_headers` y revisa que impida los marcos, que la política no tenga `unsafe-inline` y que deje pedir solo a la API publicada. Antes de la corrección fallaba porque el archivo no existía; después pasaron.
- **Comprobado a mano** en la computadora: la API local manda las cinco cabeceras. El frontend compilado, servido con las mismas cabeceras que pone Netlify (cambiando solo la dirección de la API por la local), funcionó en todas las pantallas (estaciones, detalle, entrar, mi actividad, historial, panel del operador con sus pestañas y la confirmación de pago, crear cuenta) sin ningún error en la consola. Una página ajena que intentó mostrar la aplicación dentro de un marco recibió un marco vacío con error: el navegador lo bloqueó.
- **Queda por comprobar después de publicar:** que Netlify y Render manden las cabeceras en la versión publicada.

### H06 — Se pueden crear cuentas sin límite

- **Mejorar en:** el registro (`POST /api/auth/registro`).
- **Porque:** un programa puede llenar la base de cuentas falsas.
- **Cómo reproducirlo:** crear 30 cuentas seguidas desde el mismo lugar.
  - Resultado obtenido: las 30 se crearon (`201`) en 2,1 segundos.
  - Resultado esperado: un límite de cuentas nuevas por dirección de red en un lapso.
- **Gravedad:** Media. **Entrega:** Día 2-3. **Estado:** Corregido.
- **Corrección:** regla nueva **RN36**: desde una misma conexión se pueden hacer como máximo **20 intentos de crear cuenta por hora**; al llegar a 20, esa conexión espera 60 minutos y recibe `429 DEMASIADOS_REGISTROS` con el mensaje "Se crearon demasiadas cuentas desde esta conexión. Probá de nuevo en 60 minutos." Cuentan los registros que crean la cuenta y también los que chocan con un email ya registrado (si no, alguien podría probar emails sin límite para saber cuáles tienen cuenta); los datos inválidos no cuentan.
  - Se eligió 20 por hora y no menos porque en una escuela o en la sede de la asociación muchas personas comparten la misma conexión: con un límite chico, una clase entera no podría registrarse.
  - Para saber desde qué conexión llega cada pedido, la API usa `trust proxy` = 1 en producción, porque en Render hay un proxy delante. Con ese valor Express toma la dirección que agregó el proxy y no le cree a la que mande el cliente (con `true` se podría inventar una dirección para saltear el límite). Se puede cambiar con la variable `TRUST_PROXY`. **Corregido en H19:** en Render hay tres intermediarios y no uno, así que el valor de producción pasó a 3.
  - Reusa el `LimitadorDeIntentos` de H01, con otra clave (la dirección en lugar del email). El conteo vive en la memoria del servidor.
  - Archivos: `backend/src/services/auth.service.ts` (`registrar`), `backend/src/routes/rutas.ts` (le pasa `req.ip`), `backend/src/app.ts` y `backend/src/config.ts` (`trust proxy`, `TRUST_PROXY`), `backend/src/server.ts`, `backend/src/domain/tipos.ts`, `backend/.env.example`; `backend/tests/entorno.ts` (los vecinos de prueba llegan desde conexiones distintas); `docs/spec.md` (RN36 y criterio en HU01), `docs/plan.md`, `README.md`.
- **Test que lo prueba:** `backend/tests/seguridad.test.ts`, "H06 — Límite de cuentas nuevas por conexión (RN36)" (3 tests): 20 cuentas pasan, la 21 recibe 429, otra conexión sigue pudiendo y a los 60 minutos se libera; los emails repetidos cuentan; los datos inválidos no. Antes de la corrección fallaron los dos primeros (el tercero ya pasaba, porque no había ningún límite); después pasaron los tres.
- **Comprobado a mano** repitiendo la prueba de la auditoría en la API local: 30 registros seguidos desde la misma conexión (que ya había creado 5 cuentas en la prueba de H07) dieron 15 `201` y 15 `429`; el primer `429` fue el pedido 16, es decir, el intento número 21.
- **Queda por comprobar después de publicar:** que en Render el límite se aplique por conexión y no a todos juntos (que el proxy sea uno solo, como se configuró).

### H07 — El tiempo de respuesta revela qué emails tienen cuenta

- **Mejorar en:** el ingreso.
- **Porque:** si el email existe, el servidor compara la contraseña con bcrypt (lento); si no existe, responde enseguida. Midiendo el tiempo se sabe qué emails están registrados, aunque el mensaje sea el mismo.
- **Cómo reproducirlo:** medir 15 ingresos fallidos con un email registrado y 15 con uno inexistente.
  - Resultado obtenido: mediana de 70,1 ms con email registrado y 1,1 ms con email inexistente.
  - Resultado esperado: tiempos parecidos en los dos casos.
- **Gravedad:** Media. **Entrega:** Día 2-3. **Estado:** Corregido.
- **Corrección:** el ingreso ahora compara **siempre** una contraseña con bcrypt: si el email no existe (o la contraseña pasa de 72 bytes, H03), compara contra un hash de relleno y descarta el resultado. Así todos los ingresos fallidos tardan lo mismo. El hash de relleno se calcula una sola vez, con el mismo costo que los hashes reales.
  - Archivo: `backend/src/services/auth.service.ts` (`entrar`).
  - Relación con H06: el registro responde "Ya existe una cuenta con ese email", y eso también revela qué emails existen. Hace falta para que la persona sepa que ya tiene cuenta; desde H06 esos intentos cuentan para el límite de 20 por hora, así que no se pueden probar emails en masa.
- **Test que lo prueba:** `backend/tests/seguridad.test.ts`, "H07 — El tiempo de respuesta no revela qué emails tienen cuenta": cuenta cuántas veces se llama a `bcrypt.compare` en tres ingresos fallidos (email inexistente, contraseña equivocada y contraseña de más de 72 bytes); tiene que ser una vez en cada uno. Antes de la corrección falló (con el email inexistente no se llamaba nunca); después pasó.
- **Comprobado a mano** con la misma medición de la auditoría en la API local: mediana de **70,3 ms** con email registrado y **70,2 ms** con email inexistente (antes: 70,1 ms y 1,1 ms).

### H08 — "Salir" no cierra la sesión en el servidor

- **Mejorar en:** el cierre de sesión.
- **Porque:** "Salir" solo borra el token del navegador. Si alguien lo copió antes (por ejemplo, en una computadora compartida), le sigue sirviendo hasta 8 horas.
- **Cómo reproducirlo:** entrar, guardar el token, "salir" y usar el token guardado.
  - Resultado obtenido: `GET /api/yo` con ese token responde `200`.
  - Resultado esperado: después de salir, ese token deja de servir (`401`).
- **Gravedad:** Media. **Entrega:** Día 3-4. **Estado:** Corregido.
- **Corrección:** regla nueva **RN37**: "Salir" cierra la sesión también en el servidor, en todos los dispositivos de esa cuenta.
  - Cada usuario tiene ahora un número de **versión de sesión** (columna nueva `usuarios.sesion_version`, migración `003_sesion_version.sql`, que se aplica sola al iniciar el servidor). El token lleva ese número. Ruta nueva `POST /api/auth/salida`: aumenta el número, y desde ahí todos los tokens anteriores de la cuenta responden `401`. En cada pedido con sesión, la API compara el número del token con el de la base (una consulta corta).
  - Se eligió cerrar la sesión en todos los dispositivos porque es más simple y más seguro (sirve, por ejemplo, si alguien se olvidó la sesión abierta en una computadora compartida). La otra opción, una lista de tokens revocados, necesitaba una tabla más y limpiarla.
  - Los tokens que ya existían antes del cambio (sin número) valen como versión 0: siguen sirviendo hasta que la persona sale o hasta que vencen solos, a las 8 horas. Nadie tiene que volver a entrar al publicar.
  - En el frontend, "Salir" ahora avisa al servidor. No espera la respuesta: si no hay conexión, igual sale en ese navegador.
  - Archivos: `backend/migrations/003_sesion_version.sql` (nuevo), `backend/src/repositories/usuarios.repository.ts`, `backend/src/services/auth.service.ts` (`firmarToken`, `leerToken`, `salir`, `entrar`), `backend/src/http/auth.ts` (`requiereSesion`), `backend/src/routes/rutas.ts`; `frontend/src/App.tsx`, `frontend/src/api/endpoints.ts`, `frontend/src/api/cliente.ts`; `docs/spec.md` (RN37 y criterio en HU02), `docs/plan.md` (tabla `usuarios`, API, decisiones).
- **Tests que lo prueban:**
  - `backend/tests/seguridad.test.ts`, "H08 — 'Salir' cierra la sesión en el servidor (RN37)" (4 tests): el token deja de servir después de salir; salir cierra las sesiones de todos los dispositivos y se puede volver a entrar; salir de una cuenta no afecta a otra; salir sin sesión da 401. Antes de la corrección fallaron 3 (el de "no afecta a otra" ya pasaba, porque salir no hacía nada en el servidor); después pasaron los 4.
  - `frontend/src/sesionVencida.test.tsx`, "H08 — 'Salir' avisa al servidor (RN37)": al tocar "Salir" se manda `POST /api/auth/salida` con el token, y no aparece el aviso de sesión vencida. Sin el cambio, falló; con el cambio, pasó.
- **Comprobado a mano** con la misma prueba de la auditoría en la API local: `GET /api/yo` con el token antes de salir, `200`; salir, `204`; el mismo token después de salir, `401`. Al iniciar, la API aplicó la migración 003 sobre la base local que ya tenía datos, sin problemas.

### H09 — Con la sesión vencida, la pantalla sigue mostrando al usuario adentro

- **Mejorar en:** el frontend, cuando la API responde que la sesión no sirve.
- **Porque:** la pantalla dice "Tenés que entrar para hacer esto." pero el encabezado sigue mostrando el nombre y el menú del usuario, y no lo lleva a entrar de nuevo. Es confuso.
- **Cómo reproducirlo:** con una sesión iniciada, cambiar el token guardado en el navegador por uno inválido (o esperar las 8 horas) y abrir "Mi actividad".
  - Resultado obtenido: mensaje de error, pero el encabezado muestra "Prueba Interfaz · Salir".
  - Resultado esperado: se cierra la sesión sola y se va a "Entrar" con un aviso de que venció.
- **Gravedad:** Media. **Entrega:** Día 3-4. **Estado:** Corregido.
- **Corrección:**
  - Si la API responde `401 SIN_SESION` a un pedido que llevaba el token de la sesión actual, la sesión se cierra sola en el navegador: el encabezado deja de mostrar al usuario y las pantallas protegidas llevan a "Entrar", que muestra el aviso "Tu sesión venció o se cerró. Entrá de nuevo para seguir."
  - Al abrir la aplicación, una sesión guardada cuyo token ya venció (el navegador lee la fecha de vencimiento del token) no se usa: se descarta y se muestra el mismo aviso, sin pedir datos con un token vencido.
  - Después de entrar de nuevo, la aplicación vuelve a la pantalla donde estaba la persona (por ejemplo, "Historial"), en lugar de mandarla siempre a "Estaciones".
  - Una contraseña equivocada al entrar (`401 CREDENCIALES_INVALIDAS`) no se confunde con esto, y salir a propósito tampoco muestra el aviso.
  - Archivos: `frontend/src/api/cliente.ts`, `frontend/src/sesion.tsx`, `frontend/src/componentes/Comunes.tsx` (`RutaProtegida` recuerda la pantalla), `frontend/src/paginas/Entrar.tsx`; criterio nuevo en HU02 (`docs/spec.md`).
  - Para los tests de pantallas se agregó `frontend/src/pruebas/preparar.ts` (configurado en `vite.config.ts`): Node 25 o más nuevo trae su propio `localStorage`, que queda vacío y tapa el del navegador simulado; ese archivo usa el del navegador simulado.
- **Test que lo prueba:** `frontend/src/sesionVencida.test.tsx`, "H09 — Sesión vencida" (4 tests): con un 401 de la API la sesión se cierra y aparece el aviso en "Entrar"; una sesión guardada vencida no se usa ni se piden datos con ella; una contraseña equivocada no muestra el aviso; después de entrar de nuevo vuelve a la pantalla anterior. Antes de la corrección fallaron 3 (el de la contraseña equivocada ya pasaba); después pasaron los 4.
- **Comprobado a mano** en el navegador con la API local: se entró como vecina, se cerró la sesión desde afuera (con su token), y al tocar "Mi actividad" la aplicación fue a "Entrar" con el aviso; al entrar de nuevo volvió a "Mi actividad"; después, "Salir" llevó a "Entrar" sin aviso.

### H10 — Con el servidor dormido, solo dice "Cargando…" sin explicar

- **Mejorar en:** el frontend, mientras espera respuestas.
- **Porque:** el plan gratuito de Render "duerme" la API y el primer pedido puede tardar casi un minuto. Durante ese tiempo la pantalla solo dice "Cargando…" y parece colgada.
- **Cómo reproducirlo:** demorar 25 segundos las respuestas de la API y abrir "Estaciones".
  - Resultado obtenido: a los 12 segundos la pantalla sigue diciendo solo "Cargando…".
  - Resultado esperado: después de unos segundos, un aviso de que el servidor se está despertando y puede tardar hasta un minuto.
- **Gravedad:** Media. **Entrega:** Día 3-4. **Estado:** Corregido.
- **Corrección:** si una respuesta tarda más de **5 segundos**, debajo de "Cargando…" aparece: "El servidor se está despertando: cuando nadie lo usa por un rato se duerme, y la primera respuesta puede tardar hasta un minuto. No hace falta recargar la página." El mismo aviso aparece en "Entrar" y en "Crear cuenta" mientras el botón dice "Entrando…" o "Creando…", porque muchas veces lo primero que se hace en la versión publicada es entrar.
  - Archivos: `frontend/src/componentes/Comunes.tsx` (`useDemora`, `Cargando`), `frontend/src/paginas/Entrar.tsx`, `frontend/src/paginas/Registro.tsx`.
- **Test que lo prueba:** `frontend/src/servidorLento.test.tsx` (2 tests, con un reloj simulado): "Cargando…" no muestra el aviso a los 4,9 segundos y sí a los 5,1; al entrar, con una API que no contesta, el aviso aparece a los 5 segundos. Antes de la corrección fallaron los dos; después pasaron.
- **Comprobado a mano** en el navegador, demorando 25 segundos cada respuesta de la API local: a los 2 segundos "Estaciones" decía solo "Cargando…"; a los 6,5 segundos ya mostraba el aviso. En "Entrar", a los 6,5 segundos también.

### H11 — Se acepta una fecha de nacimiento imposible (1800)

- **Mejorar en:** el registro.
- **Porque:** la fecha de nacimiento no tiene límite hacia atrás: se puede crear una cuenta de 226 años, lo que vuelve poco confiable el dato de la edad.
- **Cómo reproducirlo:** registrarse con fecha de nacimiento 1800-01-01.
  - Resultado obtenido: `201`, y "Mi actividad" informa 226 años.
  - Resultado esperado: el registro se rechaza con un mensaje en la fecha.
- **Gravedad:** Baja. **Entrega:** Día 4-5. **Estado:** Corregido.
- **Corrección:** se amplió **RN01**: la persona puede tener **como máximo 120 años**. Una fecha más vieja se rechaza con `400` y el mensaje en el campo: "Revisá la fecha de nacimiento: no puede ser de hace más de 120 años." Se eligió 120 porque no deja afuera a nadie real: hoy no hay personas vivas de esa edad.
  - Archivos: `backend/src/domain/edad.ts` (`EDAD_MAXIMA_REGISTRO`), `backend/src/services/auth.service.ts` (`registrar`); `docs/spec.md` (RN01 y criterio en HU01), `docs/plan.md`.
- **Test que lo prueba:** `backend/tests/auth.test.ts`, "H11 — Fecha de nacimiento posible (RN01)" (2 tests): 1800 se rechaza con el error en el campo; 120 años justos se aceptan y 121 no. Antes de la corrección fallaron los dos; después pasaron.
- **Comprobado a mano** en la API local: con 01/01/1800, `400` con el mensaje; con 15/06/1950, `201`.

### H12 — Cancelar una reserva no pide confirmación

- **Mejorar en:** "Mi actividad", botón "Cancelar reserva".
- **Porque:** un toque sin querer cancela la reserva, y el vehículo puede quedar para otra persona.
- **Cómo reproducirlo:** reservar y tocar "Cancelar reserva".
  - Resultado obtenido: se cancela en el acto.
  - Resultado esperado: pide confirmar antes de cancelar.
- **Gravedad:** Baja. **Entrega:** Día 4-5. **Estado:** Corregido.
- **Corrección:** "Cancelar reserva" ahora muestra un recuadro: "¿Cancelar la reserva del B-001 en Plaza Central? El vehículo queda libre y otra persona puede reservarlo.", con **"Sí, cancelar reserva"** y **"No, mantenerla"**. El recuadro es el mismo componente que el de los pagos (H04), que pasó a ser común (`Confirmacion`), así las dos confirmaciones se ven y se usan igual.
  - Archivos: `frontend/src/componentes/Comunes.tsx` (`Confirmacion`), `frontend/src/paginas/MiActividad.tsx`, `frontend/src/paginas/operador/PanelOperador.tsx` (usa el componente común; los tests de H04 siguen pasando); criterio nuevo en HU05.
- **Test que lo prueba:** `frontend/src/detallesDeUso.test.tsx`, "H12 — Cancelar una reserva pide confirmación" (2 tests): pregunta antes y "No, mantenerla" no cancela; "Sí, cancelar reserva" cancela una sola vez. Antes de la corrección fallaron los dos; después pasaron.
- **Comprobado a mano** en el navegador (con la API de demostración, porque a esa hora ya no se podía reservar): se reservó el B-001, "Cancelar reserva" mostró el recuadro, "No, mantenerla" dejó la reserva y "Sí, cancelar reserva" la canceló ("Cancelaste la reserva.").

### H13 — El título de la pestaña es siempre el mismo

- **Mejorar en:** el frontend.
- **Porque:** todas las pantallas se llaman "RodaBarrio". Con varias pestañas abiertas, o con un lector de pantalla, no se sabe en qué pantalla se está.
- **Cómo reproducirlo:** abrir "Estaciones" y "Panel del operador" y mirar el título de la pestaña.
  - Resultado obtenido: "RodaBarrio" en las dos.
  - Resultado esperado: el nombre de la pantalla en el título.
- **Gravedad:** Baja. **Entrega:** Día 4-5. **Estado:** Corregido.
- **Corrección:** cada pantalla pone su nombre en la pestaña: "Estaciones · RodaBarrio", "Plaza Central · RodaBarrio" (el detalle usa el nombre de la estación), "Entrar · RodaBarrio", "Crear cuenta · RodaBarrio", "Mi actividad · RodaBarrio", "Historial · RodaBarrio", "Panel del operador · RodaBarrio" y "Página no encontrada · RodaBarrio".
  - Archivos: `frontend/src/componentes/Comunes.tsx` (`useTitulo`) y cada pantalla de `frontend/src/paginas/`; `frontend/src/App.tsx` (la página no encontrada pasó a ser un componente).
- **Test que lo prueba:** `frontend/src/detallesDeUso.test.tsx`, "H13 — El título de la pestaña dice en qué pantalla se está" (5 pantallas). Antes de la corrección fallaron las 5; después pasaron.
- **Comprobado a mano** en el navegador: los títulos de estaciones, detalle de Plaza Central, entrar, crear cuenta y página no encontrada fueron los esperados.

### H14 — El historial muestra 100 viajes como máximo y no avisa

- **Mejorar en:** "Historial" (`GET /api/yo/historial`).
- **Porque:** la consulta trae como máximo los últimos 100 viajes. Un vecino con más viajes ve una lista incompleta sin saberlo.
- **Cómo reproducirlo:** leer `viajesRepo.finalizadosDe` (`LIMIT 100`) y la pantalla de historial, que no indica el corte.
  - Resultado obtenido: el corte es silencioso.
  - Resultado esperado: paginar o avisar que se muestran los últimos 100.
- **Gravedad:** Baja. **Entrega:** Día 4-5. **Estado:** Corregido.
- **Corrección:** `GET /api/yo/historial` sigue devolviendo los últimos 100 viajes y 100 pagos (así la respuesta no crece sin límite), y además `totalViajes` y `totalPagos`. Si hay más de los que se muestran, la pantalla avisa debajo de cada tabla: "Se muestran los últimos 100 de 150 viajes. Los anteriores también cuentan para la deuda." Se eligió avisar y no paginar porque 100 viajes ya es mucho historial para un vecino del barrio.
  - Archivos: `backend/src/services/yo.service.ts`, `backend/src/repositories/viajes.repository.ts` (`contarFinalizadosDe`), `backend/src/repositories/cuentas.repository.ts` (`contarPagosDe`), `frontend/src/paginas/Historial.tsx`, `frontend/src/api/endpoints.ts`; criterio nuevo en HU08, `docs/plan.md`.
  - También tenían el mismo corte los **pagos**, que en la auditoría no se habían anotado: se resolvió igual.
- **Tests que lo prueban:**
  - `backend/tests/viajes.test.ts`, "H14": con 101 viajes y 101 pagos, la respuesta trae 100 de cada uno y los totales 101. Antes de la corrección falló (no había totales); después pasó.
  - `frontend/src/detallesDeUso.test.tsx`, "H14" (2 tests): con más de los que se muestran aparece el aviso; si se muestran todos, no. Antes de la corrección falló el primero (el segundo ya pasaba, porque no había aviso); después pasaron los dos.
- **Comprobado a mano** en la API local: la vecina de prueba tiene 1 viaje y 1 pago, y la respuesta trae `totalViajes: 1` y `totalPagos: 1`, sin aviso en la pantalla.

### H15 — La aplicación no tiene ícono de pestaña

- **Mejorar en:** el frontend (`index.html` y `public/`).
- **Porque:** el navegador pide `/favicon.ico` en cada carga y recibe `404`. La pestaña y los favoritos muestran el ícono genérico, y la consola del navegador muestra un error en cada pantalla.
- **Cómo reproducirlo:** abrir la aplicación con la consola del navegador abierta. *(Encontrado al probar la navegación de H02.)*
  - Resultado obtenido: `404 GET /favicon.ico` y "Failed to load resource" en la consola.
  - Resultado esperado: un ícono propio y la consola sin errores.
- **Gravedad:** Baja. **Entrega:** Día 4-5. **Estado:** Corregido.
- **Corrección:** ícono nuevo `frontend/public/favicon.svg` (una bicicleta blanca sobre el verde de la aplicación, dibujada en SVG, sin imágenes externas) y `<link rel="icon">` en `frontend/index.html`. La política de seguridad de H05 lo permite porque es un archivo propio.
- **Test que lo prueba:** `frontend/src/detallesDeUso.test.tsx`, "H15" (2 tests): `index.html` declara el ícono y el archivo existe y es un SVG. Antes de la corrección fallaron los dos; después pasaron.
- **Comprobado a mano:** `GET /favicon.svg` responde `200 image/svg+xml` y la consola del navegador ya no muestra errores al recorrer las pantallas.

## Probado y resistió

Estas pruebas se hicieron y la aplicación respondió bien; quedan anotadas porque también son resultados.

| Prueba | Resultado |
|---|---|
| Token con el rol cambiado a "operador" | `401`: la firma no coincide. |
| Un vecino intenta cancelar la reserva de otro | `404`: no puede ver ni tocar datos ajenos. |
| Nombre de 10 000 caracteres | `400` con el error en el campo. |
| JSON roto | `400 JSON_INVALIDO`, sin detalles internos. |
| Cuerpo de 30 KB | `413 PEDIDO_MUY_GRANDE`. |
| `vehiculoId` como texto, con decimales o negativo | `400` en los tres casos. |
| Nombre con solo espacios | `400`. |
| Nombre `<img src=x onerror=alert(1)>` mostrado en el panel del operador | Se ve como texto; no se ejecutó nada. |
| Email `' OR 1=1 --` en el ingreso | `401`: las consultas son parametrizadas. |
| Pedido desde otro sitio (CORS) | La API no le da permiso. |
| Doble clic en "Reservar 10 min" | Se crea una sola reserva. |
| API caída | La pantalla explica que no se pudo conectar. |
| Todas las pantallas a 360 px de ancho | Nada se sale de la pantalla. |

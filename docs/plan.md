# RodaBarrio — Plan técnico

> Cómo se construye lo que define `spec.md`. Autor: agente arquitecto. Revisado y aprobado por el agente revisor antes de pasar a las tareas.

## 1. Arquitectura

```
[Navegador] --HTTP/JSON--> [Frontend React (Netlify)] --fetch--> [API Express (Render)] --SQL--> [PostgreSQL (Neon)]
```

**Backend en tres capas**

| Capa | Carpeta | Responsabilidad |
|---|---|---|
| Rutas | `backend/src/routes/rutas.ts` | Leen el pedido HTTP (params, body, sesión), llaman al servicio y responden con el código correcto. Sin reglas de negocio. |
| Servicios | `backend/src/services/` | Todas las reglas de negocio (RN). Abren transacciones cuando tocan varias tablas. Piden la hora al reloj. |
| Repositorios | `backend/src/repositories/` | Único lugar con SQL. Consultas parametrizadas. Traducen filas a objetos del dominio. |

Además: `src/domain/` con funciones puras (precio, horario, edad) que no dependen de la base ni de Express; `src/http/` con autenticación, manejo de errores y cabeceras de seguridad; `src/db/` con la conexión (pool de `pg` para Neon o PGlite local) y las migraciones; CORS se configura en `src/app.ts`.

**Frontend:** React + TypeScript + Vite con React Router. Toda llamada a la API pasa por `frontend/src/api/`; las pantallas están en `src/paginas/` (las del operador en `src/paginas/operador/`), los componentes comunes en `src/componentes/` y el formato de pesos y fechas en `src/utils/`. Las pantallas muestran lo que responde el backend y no recalculan reglas.

**Por qué esta arquitectura:** las reglas son lo que se evalúa del proyecto y tienen que poder probarse sin pantalla ni base (funciones puras en `domain`) y con la base pero sin pantalla (servicios con tests de API). Separar rutas, servicios y repositorios permite cambiar una capa sin tocar las otras.

## 2. Base de datos

**PostgreSQL**, porque:
- las reglas de concurrencia (RN16, RN17) necesitan **transacciones** y **bloqueo de filas** (`SELECT … FOR UPDATE`), y **índices únicos parciales** que garanticen en la base "una sola reserva activa por vehículo";
- es la base vista en el curso y Neon la ofrece gratis en la nube cambiando solo la cadena de conexión.

Los montos se guardan como `integer` (pesos enteros, D23). Las fechas y horas como `timestamptz` (instante absoluto); la conversión a hora de Argentina se hace en el dominio.

### Modelo de datos

**usuarios**

| Campo | Tipo | Restricciones |
|---|---|---|
| id | serial | PK |
| nombre | text | NOT NULL, 1 a 60 caracteres |
| email | text | NOT NULL, UNIQUE (se guarda en minúsculas) |
| password_hash | text | NOT NULL (bcrypt) |
| fecha_nacimiento | date | NOT NULL |
| rol | text | NOT NULL, `vecino` u `operador` |
| creado_en | timestamptz | NOT NULL |
| sesion_version | integer | NOT NULL, por defecto 0. Aumenta al salir (RN37). Migración `003_sesion_version.sql` |

**estaciones**

| Campo | Tipo | Restricciones |
|---|---|---|
| id | serial | PK |
| nombre | text | NOT NULL, UNIQUE |
| direccion | text | NOT NULL |
| capacidad | integer | NOT NULL, CHECK 1 a 50 |

**vehiculos**

| Campo | Tipo | Restricciones |
|---|---|---|
| id | serial | PK |
| codigo | text | NOT NULL, UNIQUE, CHECK formato `B-999` o `M-999` según tipo |
| tipo | text | NOT NULL, `bicicleta` o `monopatin` |
| estado | text | NOT NULL, `disponible`, `reservado`, `en_uso` o `en_mantenimiento` |
| estacion_id | integer | FK a estaciones; CHECK: es NULL si y solo si el estado es `en_uso` (RN10) |

**tarifas**

| Campo | Tipo | Restricciones |
|---|---|---|
| tipo | text | PK, `bicicleta` o `monopatin` |
| precio_fraccion | integer | NOT NULL, CHECK 1 a 100 000 |
| actualizada_en | timestamptz | NOT NULL |

**reservas**

| Campo | Tipo | Restricciones |
|---|---|---|
| id | serial | PK |
| usuario_id | integer | FK usuarios |
| vehiculo_id | integer | FK vehiculos |
| creada_en | timestamptz | NOT NULL |
| vence_en | timestamptz | NOT NULL (creada_en + 10 min) |
| estado | text | `activa`, `usada`, `vencida` o `cancelada` |
| finalizada_en | timestamptz | NULL mientras está activa |

Índices únicos parciales: una sola reserva `activa` por `vehiculo_id` (RN16) y una sola por `usuario_id` (RN17).

**viajes**

| Campo | Tipo | Restricciones |
|---|---|---|
| id | serial | PK |
| usuario_id | integer | FK usuarios |
| vehiculo_id | integer | FK vehiculos |
| reserva_id | integer | FK reservas, NULL si se retiró sin reserva |
| estacion_origen_id | integer | FK estaciones |
| estacion_destino_id | integer | FK estaciones, NULL mientras está en curso |
| inicio | timestamptz | NOT NULL |
| fin | timestamptz | NULL mientras está en curso |
| precio_fraccion | integer | NOT NULL: tarifa congelada al retirar (RN30) |
| costo | integer | NULL mientras está en curso, ≥ 0 |
| falla_informada | boolean | NOT NULL, por defecto false |
| estado | text | `en_curso` o `finalizado` |

Índices únicos parciales: un solo viaje `en_curso` por `usuario_id` (RN17) y por `vehiculo_id`.

**pagos**

| Campo | Tipo | Restricciones |
|---|---|---|
| id | serial | PK |
| usuario_id | integer | FK usuarios (el vecino) |
| operador_id | integer | FK usuarios (quien lo registró) |
| monto | integer | NOT NULL, CHECK > 0 |
| creado_en | timestamptz | NOT NULL |

La **deuda** no se guarda: se calcula como `SUM(viajes.costo) − SUM(pagos.monto)` del vecino (RN31). Así no puede desincronizarse.

**Migraciones:** archivos SQL numerados en `backend/migrations/` que aplica `npm run migrar` (y el servidor al iniciar), registrándolos en la tabla `schema_migrations`. Los datos iniciales (4 estaciones, 12 vehículos, 2 tarifas) están en la migración `002`.

## 3. API

Formato: JSON. Errores: `{ "error": { "codigo": "TEXTO_CORTO", "mensaje": "Mensaje para mostrar", "detalle": {...opcional} } }`. Sesión: `Authorization: Bearer <token>` (JWT de 8 horas con `id` y `rol`).

| Método y ruta | Rol | Body | Éxito | Errores | HU |
|---|---|---|---|---|---|
| `POST /api/auth/registro` | público | nombre, email, password, fechaNacimiento | 201 usuario + token | 400, 409 email repetido, 429 demasiados registros desde la conexión (RN36) | HU01 |
| `POST /api/auth/entrada` | público | email, password | 200 usuario + token | 400, 401, 429 demasiados intentos (RN35) | HU02 |
| `POST /api/auth/salida` | con sesión | — | 204 (la sesión se cierra en todos los dispositivos) | 401 | HU02 (RN37) |
| `GET /api/estaciones` | público | — | 200 estaciones con disponibles por tipo y anclajes libres | — | HU03 |
| `GET /api/estaciones/:id` | público | — | 200 estación con sus vehículos disponibles | 404 | HU03 |
| `GET /api/tarifas` | público | — | 200 tarifas | — | HU03 |
| `POST /api/reservas` | vecino | vehiculoId | 201 reserva | 400, 403, 404, 409 | HU04 |
| `POST /api/reservas/:id/cancelar` | vecino | — | 200 reserva | 404, 409 | HU05 |
| `POST /api/viajes` | vecino | vehiculoId | 201 viaje | 400, 403, 404, 409 | HU06 |
| `POST /api/viajes/:id/devolver` | vecino | estacionId, falla | 200 viaje con costo | 400, 404, 409 estación llena (con `estacionesConLugar`) | HU07 |
| `GET /api/yo` | vecino | — | 200 perfil, deuda, reserva activa, viaje en curso con costo actual | 401 | HU08 |
| `GET /api/yo/historial` | vecino | — | 200 últimos 100 viajes y 100 pagos, más `totalViajes` y `totalPagos` | 401 | HU08 |
| `GET /api/operador/estado` | operador | — | 200 estaciones con ocupación y todos los vehículos | 401, 403 | HU09 |
| `POST /api/operador/estaciones` | operador | nombre, direccion, capacidad | 201 | 400, 409 | HU10 |
| `PATCH /api/operador/estaciones/:id` | operador | capacidad | 200 | 400, 404, 409 | HU10 |
| `POST /api/operador/vehiculos` | operador | codigo, tipo, estacionId | 201 | 400, 404, 409 | HU11 |
| `POST /api/operador/vehiculos/:id/mantenimiento` | operador | — | 200 | 404, 409 | HU12 |
| `POST /api/operador/vehiculos/:id/reactivar` | operador | — | 200 | 404, 409 | HU12 |
| `GET /api/operador/deudores` | operador | — | 200 vecinos con deuda > 0 | 401, 403 | HU13 |
| `POST /api/operador/pagos` | operador | usuarioId, monto | 201 pago y deuda nueva | 400, 404, 409 | HU13 |
| `PUT /api/operador/tarifas/:tipo` | operador | precioFraccion | 200 | 400, 404 | HU14 |
| `GET /api/salud` | público | — | 200 `{ ok: true }` | — | — |

## 4. Dónde vive cada regla

| Regla | Dónde se programa |
|---|---|
| RN01 registro, edad 14 y edad máxima 120 | `services/auth.service.ts` (`registrar`) + `domain/edad.ts` (`EDAD_MINIMA_REGISTRO`, `EDAD_MAXIMA_REGISTRO`) |
| RN01 contraseña de hasta 72 bytes | `domain/tipos.ts` (`passwordDemasiadoLarga`, cuenta bytes UTF-8) usado en `services/auth.service.ts` (`registrar`, `entrar` y `asegurarOperadorInicial`) |
| RN02 edad 16 para monopatín | `services/reservas.service.ts` y `services/viajes.service.ts` con `domain/edad.ts` |
| RN03 operador inicial | `services/auth.service.ts` (`asegurarOperadorInicial`), llamado al iniciar el servidor (`server.ts`) |
| RN04 sesión y roles | `http/auth.ts` (middlewares `requiereSesion` y `requiereRol`) |
| RN37 salir cierra la sesión en el servidor | `services/auth.service.ts` (`salir`, que aumenta `usuarios.sesion_version`); el token lleva la versión (`ver`) y `requiereSesion` la compara con la de la base en cada pedido |
| RN05 hash de contraseñas | `services/auth.service.ts` (bcrypt, con la librería `bcryptjs`); las respuestas nunca incluyen `password_hash` |
| RN35 límite de intentos de ingreso | `domain/limitador.ts` (`LimitadorDeIntentos`, en memoria) usado por `services/auth.service.ts` (`entrar`); responde 429 `DEMASIADOS_INTENTOS`. Para que el tiempo de respuesta no revele qué emails existen, siempre se compara una contraseña con bcrypt (con un hash de relleno si el email no existe) |
| RN36 límite de cuentas nuevas por conexión | `services/auth.service.ts` (`registrar`, con otro `LimitadorDeIntentos` por dirección de red); la dirección sale de `req.ip`, con `trust proxy` = 3 en producción (`app.ts`, variable `TRUST_PROXY`; ver H19); responde 429 `DEMASIADOS_REGISTROS` |
| RN06 hora de Argentina | `domain/horario.ts` (`horaLocal`, que devuelve la fecha y la hora de Argentina) |
| RN07, RN08 horarios | `domain/horario.ts` (`puedeReservar`, `puedeRetirar`), usados por los servicios |
| RN09 devolver a toda hora | `services/viajes.service.ts` (`devolver` no consulta horario) |
| RN10, RN11 anclajes | `repositories/estaciones.repository.ts` (conteo en SQL) |
| RN12 capacidad | `services/operador.service.ts` + CHECK en la base |
| RN13 alta de estación | `services/operador.service.ts` + UNIQUE en la base |
| RN14 alta de vehículo | `services/operador.service.ts` + `domain/validaciones.ts` (formato del código) |
| RN15 reserva de 10 min | `services/reservas.service.ts` (`reservar`) |
| RN16 una reserva activa por vehículo | `services/reservas.service.ts` (bloqueo del vehículo) + índice único parcial |
| RN17 una reserva o un viaje por vecino | servicios de reservas y viajes (bloqueo de la fila del usuario) + índices únicos parciales |
| RN18 vencimiento | `services/contexto.ts` (`vencerReservas`), al empezar cada operación y consulta |
| RN19 bloqueo por 3 vencidas | `services/reservas.service.ts` + `repositories/reservas.repository.ts` |
| RN20 cancelar | `services/reservas.service.ts` (`cancelar`) |
| RN21 reserva usada | `services/viajes.service.ts` (`retirar`) |
| RN22 retirar | `services/viajes.service.ts` (`retirar`) |
| RN23 límite de deuda | servicios de reservas y viajes, con `repositories/cuentas.repository.ts` |
| RN24 estación llena | `services/viajes.service.ts` (`devolver`) |
| RN25 falla informada | `services/viajes.service.ts` (`devolver`) |
| RN26 tarifas | `services/operador.service.ts` + CHECK en la base |
| RN27, RN28, RN29 precio | `domain/precio.ts` (`calcularCosto`), función pura |
| RN30 tarifa congelada | `services/viajes.service.ts` guarda `precio_fraccion` al retirar |
| RN31 deuda | `repositories/cuentas.repository.ts` (`deudaDe`) |
| RN32 pagos | `services/operador.service.ts` (`registrarPago`, con bloqueo del usuario) |
| RN33, RN34 mantenimiento | `services/operador.service.ts` |

## 5. Decisiones técnicas importantes

| Decisión | Motivo | Alternativa | Por qué no |
|---|---|---|---|
| **Concurrencia:** cada operación que cambia estado abre una transacción y bloquea con `FOR UPDATE` la fila del **usuario** y la del **vehículo** (en ese orden, para evitar bloqueos mutuos). Además, índices únicos parciales en la base. | Dos pedidos simultáneos sobre el mismo vehículo o del mismo vecino se ejecutan de a uno: el segundo ve el estado ya cambiado y recibe 409 (RN16, RN17). El índice es la última red: si algo fallara en el código, la base rechaza el duplicado (el servicio traduce el error `23505` a 409). | Solo validar en el código. | Entre "leer que está disponible" y "guardar la reserva" otro pedido puede colarse. |
| **Reloj inyectable:** los servicios reciben un objeto `reloj` con `ahora()`. | Las reglas dependen de la hora (10 minutos, 120 minutos, horarios, 7 días). En los tests se fija y se avanza el reloj; un test de 24 horas dura milisegundos. | Usar `new Date()` en cada servicio. | Los tests dependerían del día y la hora en que se corren. |
| **Hora de Argentina con `Intl.DateTimeFormat`** y zona `America/Argentina/Buenos_Aires`. | El servidor (Render) usa UTC: las 23:30 de Argentina ya son otro día en UTC. | Restar 3 horas a mano. | Frágil y mala práctica (se vio en la clase 8 del Módulo 4). |
| **Vencimiento perezoso:** las reservas vencidas se marcan al empezar cada operación o consulta, no con un proceso programado. | Render gratuito "duerme" el servidor: un proceso programado no correría. El resultado es el mismo porque nadie ve el estado sin hacer un pedido. | Tarea programada cada minuto. | Más infraestructura y no funciona con el servidor dormido. |
| **Sesión con JWT** (8 horas) firmado con `JWT_SECRET`. Desde la mejora H08, el token lleva un número de versión de sesión del usuario: "Salir" aumenta ese número y los tokens viejos dejan de servir (RN37). | Casi sin estado en el servidor y simple de desplegar; con la versión, salir de verdad cierra la sesión. Cuesta una consulta corta por pedido con sesión. | Sesiones en base de datos, o una lista de tokens revocados. | Más tablas y limpieza para un proyecto chico; la versión resuelve lo mismo con una sola columna. |
| **Precio en una función pura** `calcularCosto(segundos, precioFraccion, mismaEstacion)`. | Las reglas de precio tienen muchos casos borde; como función pura se prueban todos sin base. | Calcular en SQL. | Difícil de probar y de leer. |
| **Tests sobre PostgreSQL real:** si existe `DATABASE_URL_TEST` se usa esa base (por ejemplo, Neon); si no, los tests levantan **PGlite** (PostgreSQL compilado a WebAssembly) en memoria. | Los tests corren en cualquier computadora sin instalar PostgreSQL, y en la base de prueba de Neon cuando está configurada. | `pg-mem` o mocks. | No es PostgreSQL real: no prueba índices parciales ni CHECK. |
| **Sin pago online ni notificaciones.** | Fuera de alcance (spec, sección 3). | — | — |
| **Cabeceras de seguridad** (mejora H05): la API manda `X-Content-Type-Options`, `X-Frame-Options`, `Referrer-Policy`, `Content-Security-Policy` y `Cache-Control: no-store` en todas sus respuestas (`http/cabeceras.ts`); Netlify las manda para el frontend desde `frontend/public/_headers`, con una política que solo permite scripts y estilos propios y pedidos a la API publicada. | Evitan que otra página muestre la aplicación en un marco (clickjacking), que se ejecute código de otro origen y que los datos personales queden en la caché. | La librería `helmet`. | Son cinco cabeceras fijas: escribirlas a mano no suma una dependencia y deja claro qué hace cada una. |
| **Dirección de quien pide detrás de los proxies** (mejoras H06 y H19): `app.set('trust proxy', 3)` en producción. | En Render la API está detrás de tres intermediarios (Cloudflare, un balanceador y un proxy interno), comprobado en H19 con una ruta de diagnóstico. Cada uno agrega una dirección al final de `X-Forwarded-For`. Con 3, Express toma la que agregó Cloudflare, que es la real, y no le cree a lo que mande el cliente. Con 1 (lo que se puso en H06) tomaba la del balanceador, que cambia en cada pedido, y el límite nunca se alcanzaba. | `trust proxy` = `true`. | Con `true`, Express toma la primera dirección de `X-Forwarded-For`, que la puede inventar el cliente para saltear el límite. |

## 6. Preguntas para el analista

Mientras diseñaba, aparecieron tres huecos que la spec no respondía. No se resolvieron en el plan: se le pasaron al analista, que los llevó al cliente.

| Pregunta | Respuesta del cliente | Decisión |
|---|---|---|
| ¿Dónde se da de alta un vehículo nuevo y puede repetirse el código? | En una estación con lugar; el código no se repite. | D21 → RN14 |
| ¿Un vehículo en mantenimiento ocupa anclaje? | Sí: cualquier vehículo que esté en la estación ocupa un anclaje. | D22 → RN10 |
| ¿Los montos tienen centavos? | No: pesos enteros. | D23 → RN26 |

**Preguntas pendientes: 0.**

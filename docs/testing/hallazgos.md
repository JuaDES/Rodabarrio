# Hallazgos de testing

Registro de todas las fallas encontradas al intentar romper el proyecto, de las mejoras nuevas y de los pedidos del profesor, con su corrección.
Cada hallazgo tiene un **ANTES** (cómo estaba y a qué afecta, se completa al detectarlo con `/auditar`), un **DESPUÉS** (cómo quedó, se completa al corregirlo con `/mejora`) y un **SEGUIMIENTO** (cuándo se mostró y qué dijo el profesor, se completa con `/profe`). Así se ve el avance del proyecto a lo largo del tiempo.

El detalle completo de cada corrección (decisiones, mensajes exactos, efectos sobre datos anteriores) está en `docs/mejoras.md`. Las salidas completas de las pruebas están en `docs/pruebas/`.

- **Tipo:** Defecto · Mejora · Pedido del profesor
- **Estado:** **Abierto** (registrado, sin empezar) · **En corrección** · **Corregido** (con su test y todos los tests pasando) · **Verificado** (mostrado en clase, aprobado por el profesor y unido a `main`)
- **Severidad:** *Crítica* = permite saltear la seguridad o las reglas; *Alta* = deja datos inconsistentes o expone a un ataque conocido; *Media* = error mal manejado o riesgo acotado; *Baja* = detalle.
- **Fechas:** las fechas **reales** salen del historial de Git (fecha de autor del commit). Lo que todavía no pasó lleva la palabra **planificada**; cuando ocurre, se reemplaza por la fecha real.

## Resumen

| ID | Tipo | Hallazgo | Componente | Severidad | Parte | Detección | Corrección | Muestra en clase | Estado |
|---|---|---|---|---|---|---|---|---|---|
| H01 | Defecto | Se pueden probar contraseñas sin límite | Backend | Crítica | 1 | 30/11/2026 | 01/12/2026 | 10/12/2026 | Verificado |
| H02 | Defecto | Dependencias con vulnerabilidades conocidas | Backend y frontend | Alta | 2 | 30/11/2026 | 01/12/2026 | 10/12/2026 | Verificado |
| H03 | Defecto | Con contraseñas de más de 72 bytes, otra contraseña también entra | Backend | Alta | 2 | 30/11/2026 | 01/12/2026 | 10/12/2026 | Verificado |
| H04 | Defecto | Registrar un pago no pide confirmación | Frontend | Alta | 2 | 30/11/2026 | 01/12/2026 | 10/12/2026 | Verificado |
| H05 | Defecto | Faltan las cabeceras de seguridad | Despliegue y backend | Media | 3 | 30/11/2026 | 01/12/2026 | 14/12/2026 | Verificado |
| H06 | Defecto | Se pueden crear cuentas sin límite | Backend | Media | 3 | 30/11/2026 | 01/12/2026 | 14/12/2026 | Verificado |
| H07 | Defecto | El tiempo de respuesta revela qué emails tienen cuenta | Backend | Media | 3 | 30/11/2026 | 01/12/2026 | 14/12/2026 | Verificado |
| H08 | Defecto | "Salir" no cierra la sesión en el servidor | Backend, base de datos y frontend | Media | 4 | 30/11/2026 | 01/12/2026 | 14/12/2026 | Verificado |
| H09 | Defecto | Con la sesión vencida, la pantalla sigue mostrando al usuario | Frontend | Media | 4 | 30/11/2026 | 01/12/2026 | 14/12/2026 | Verificado |
| H10 | Defecto | Con el servidor dormido, solo dice "Cargando…" | Frontend | Media | 4 | 30/11/2026 | 01/12/2026 | 14/12/2026 | Verificado |
| H11 | Defecto | Se acepta una fecha de nacimiento imposible | Backend | Baja | 5 | 30/11/2026 | 01/12/2026 | Sin muestra en clase (se suspendió la del 15/12) | Corregido |
| H12 | Defecto | Cancelar una reserva no pide confirmación | Frontend | Baja | 5 | 30/11/2026 | 01/12/2026 | Sin muestra en clase (se suspendió la del 15/12) | Corregido |
| H13 | Defecto | El título de la pestaña es siempre el mismo | Frontend | Baja | 5 | 30/11/2026 | 01/12/2026 | Sin muestra en clase (se suspendió la del 15/12) | Corregido |
| H14 | Defecto | El historial corta en 100 viajes sin avisar | Backend y frontend | Baja | 5 | 30/11/2026 | 01/12/2026 | Sin muestra en clase (se suspendió la del 15/12) | Corregido |
| H15 | Defecto | La aplicación no tiene ícono de pestaña | Frontend | Baja | 5 | 01/12/2026 | 01/12/2026 | Sin muestra en clase (se suspendió la del 15/12) | Corregido |
| H16 | Pedido del profesor | Vocabulario técnico en el Proyecto de mejora | Documentación | — | 11 | 01/12/2026 | 01/12/2026 | 10/12/2026 | Verificado |
| H17 | Pedido del profesor | Registro de antes y después de cada hallazgo | Documentación | — | 11 | 01/12/2026 | 01/12/2026 | 10/12/2026 | Verificado |
| H18 | Pedido del profesor | Links a la versión original y a la mejorada, funcionando | Despliegue y documentación | — | 11 | 01/12/2026 | 09/12/2026 | 10/12/2026 | Verificado |
| H19 | Defecto | En Render no se aplica el límite de cuentas nuevas (RN36) | Despliegue (Render) y backend | Media | — | 14/12/2026 | 14/12/2026 | Sin muestra en clase (se suspendió la del 15/12) | Corregido |

## Avance por fecha

Lo que pasó cada día (fechas reales) y lo que está planificado. Lo arma y lo actualiza `/muestra`.

| Fecha | Detectados | Corregidos | Mostrados en clase | Acumulado: detectados / corregidos / verificados |
|---|---|---|---|---|
| 30/11/2026 | H01 a H14 (auditoría) | — | — | 14 / 0 / 0 |
| 01/12/2026 | H15 (al corregir H02); H16, H17 y H18 (pedidos del profesor) | H01 a H17 | Ninguno: la parte 1 no se pudo mostrar | 18 / 17 / 0 |
| 09/12/2026 | — | H18 (las dos versiones publicadas y comprobadas) | — | 18 / 18 / 0 |
| 10/12/2026 | — | — | H01 a H04 (partes 1 y 2), H16, H17 y H18: el profesor los aprobó, sin pedidos nuevos | 18 / 18 / 7 |
| 14/12/2026 | H19 (al comprobar H06 en la versión mejorada publicada) | H19 (en la rama `mejora/H19-limite-cuentas-render`); no hubo pedidos nuevos el 10/12 | H05 a H10 (partes 3 y 4): el profesor los aprobó, sin pedidos nuevos. Partes 1 a 4 unidas a `main` y publicadas. Al terminar la clase, el profesor avisó que fue la última. Después, por decisión de Juan, se unió todo a `main` (H11 a H15 y H19, sin muestra) | 19 / 19 / 13 |
| [PENDIENTE: según consigna de Classroom] | — | — | Sin clase: H11 a H15 y H19 no se mostraron en clase | **Entrega final por Classroom**, con lo que pida la consigna |

**Revisión previa a la muestra:** repasar la parte, correr todos los tests, probarla en las dos versiones y preparar la demostración, durante la clase y antes de mostrarla.

## Cambios de cronograma

Registro de los cambios de fechas que informa el profesor (con `/profe`). No son hallazgos: no cambian la aplicación, solo cuándo se muestra y se entrega cada parte.

### 01/12/2026 — Fechas reducidas por feriados y una Jornada EMI

- **Qué dijo el profesor:** por los feriados y una Jornada EMI (sin clases), las fechas del proyecto se reducen. Quedan solo el lunes 30/11, el martes 01/12, el jueves 10/12, el lunes 14/12, el martes 15/12 y el jueves 17/12, que es la última fecha: ese día tiene que estar todo entregado y terminado.
- **Cómo queda el plan:**

  | Fecha | Qué se corrige | Qué se muestra | Qué se entrega |
  |---|---|---|---|
  | Jue 10/12/2026 | H18: publicar las dos versiones, antes de la clase | H01 a H04 (partes 1 y 2) y los pedidos H16 a H18 | Proyecto de mejora con el cronograma nuevo |
  | Lun 14/12/2026 | Reserva para 1 o 2 pedidos nuevos del 10/12 | H05 a H10 (partes 3 y 4, severidad media) | Lo aprobado el 10/12, unido a `main` |
  | Mar 15/12/2026 | Reserva para 1 o 2 pedidos nuevos del 14/12 | H11 a H15 (parte 5, severidad baja) | Lo aprobado el 14/12, unido a `main` |
  | Jue 17/12/2026 | Nada nuevo, salvo que no quede otra | Resumen del avance | Entrega final: todo en `main` y publicado, informe de pruebas, documentos finales y marcas `[COMPLETAR]` resueltas |

- **Qué cambió en los hallazgos:** la muestra de H08 a H10 pasó del 15/12 al 14/12 y la de H11 a H15, del 17/12 al 15/12. La corrección planificada de H18 pasó del 02/12 al 10/12. La revisión previa de cada parte pasó al mismo día de su clase. Las fechas de detección y las de corrección reales no cambiaron.
- **Alcance:** los 15 defectos ya estaban corregidos (01/12/2026), así que ninguno queda fuera de alcance. Si un pedido nuevo del profesor no entra antes del 17/12, se registra como "no corregido por alcance", con su ANTES completo.

### 10/12/2026 — El trabajo de cada parte se hace en la clase

- **Qué se decidió:** desde el 10/12, la revisión de cada parte (leer el ANTES y el DESPUÉS, correr los tests y probar las dos versiones) se hace durante la clase, antes de la muestra, para que el trabajo se vea en clase. Lo que se haga desde casa se anota igual, con su fecha real.
- **Qué cambió en los hallazgos:** el campo «Revisión previa a la muestra» de cada defecto pasó de "antes de la clase" a "en la clase". Las fechas no cambiaron.

### 14/12/2026 — La clase de hoy fue la última; la entrega es por Classroom

- **Qué dijo el profesor:** al terminar la clase del lunes 14/12/2026 avisó que el martes 15/12 no hay clase, así que la de hoy fue la última. Va a publicar en Classroom una tarea, que es donde se sube el proyecto, con la consigna de todo lo que tiene que tener el proyecto final. Todavía no está publicada.
- **Cómo queda el plan:**

  | Fecha | Qué se corrige | Qué se muestra | Qué se entrega |
  |---|---|---|---|
  | ~~Mar 15/12/2026~~ | — | **Clase suspendida.** H11 a H15 (parte 5) y H19 quedan sin muestra en clase | — |
  | [PENDIENTE: según consigna de Classroom] | Nada nuevo | — | Entrega final por Classroom, con lo que pida la consigna |

- **Qué cambió en los hallazgos:** H11 a H15 y H19 pasan de "muestra 15/12 (planificada)" a "sin muestra en clase". No se cambian a 14/12 porque ese día no se mostraron. Ver abajo la decisión sobre su unión a `main`. Las fechas de detección y las de corrección reales no cambiaron. No quedan fechas de corrección planificadas: todas las correcciones ya tienen su fecha real.
- **Alcance:** los 19 hallazgos están corregidos, así que ninguno queda "no corregido por alcance". La fecha de entrega queda como `[PENDIENTE: según consigna de Classroom]` hasta que se conozca.
- **Decisión de Juan (14/12/2026, después de la clase):** como el profesor ya no va a aprobar más partes y el proyecto se entrega una sola vez por Classroom, se unió todo a `main` y a `version-mejorada` para que lo publicado esté completo: H11 a H15 (parte 5) y H19. Es una excepción a la regla 7 de `CLAUDE.md` (unir a `main` solo con la aprobación del profesor). Antes de unir se corrieron todas las pruebas: backend 109 de 109, frontend 29 de 29, las dos compilaciones sin errores y `npm audit` en 0 en los dos (`docs/pruebas/cierre-14-12-verificacion.txt`). Esos hallazgos quedan en estado "Corregido" y no "Verificado", porque el profesor no los vio.
- **Publicación (14/12/2026):** Render publicó `4ca4ecf` en las dos APIs a las 19:23, pero la mejorada siguió respondiendo con el código anterior porque reusó la compilación guardada; se volvió a publicar con "Clear build cache & deploy" en las dos. Comprobado después: en la API mejorada (19:37) y en la de producción (19:40), registrarse con fecha de nacimiento de 1800 da `400` con el aviso de los 120 años (H11), sin crear cuentas; en la mejorada, el historial trae los totales (H14). Los dos sitios de Netlify sirven el frontend nuevo y el favicon (H15). No se probó en producción el límite de cuentas por conexión (RN36, H19), porque habría que crear cuentas en la base real. Detalle: `docs/pruebas/publicacion-14-12.txt`.

---

## Plantilla

```markdown
## Hxx — (título corto)

- **Tipo:** Defecto / Mejora / Pedido del profesor · **Estado:** Abierto / En corrección / Corregido / Verificado
- **Rama y commit:** (rama · mensaje del commit)

### ANTES
- **Fecha de detección:** dd/mm/aaaa · **Detectado en:** (auditoría / al corregir Hxx / clase)
- **Mejorar en:** (qué parte del sistema)
- **Componente afectado:** Frontend / Backend / Base de datos / Despliegue
- **Área:** (permisos / validación / inyección / ingreso / reglas / concurrencia / errores / experiencia de uso / celular y accesibilidad / repositorio)
- **Porque (descripción del defecto):** (qué está mal)
- **Impacto:** (qué funcionalidad o usuario afecta y cómo)
- **Severidad:** Crítica / Alta / Media / Baja · **Prioridad:** Parte n
- **Pasos para reproducir:**
  1. …
- **Resultado esperado:** …
- **Resultado obtenido:** …
- **Evidencia:** (mensaje de error, respuesta del endpoint, salida del test o captura)

### DESPUÉS
- **Fecha de corrección:** dd/mm/aaaa (real, del commit) o dd/mm/aaaa (planificada)
- **Cambio aplicado:** (archivos y descripción breve)
- **Test que lo cubre:** (archivo y nombre del test)
- **Resultado obtenido después de corregir:** …
- **Evidencia:** (salida del test, respuesta del endpoint o captura)

### SEGUIMIENTO
- **Revisión previa a la muestra:** dd/mm/aaaa (planificada o real)
- **Mostrado en clase el:** dd/mm/aaaa (planificada o real) · **Respuesta del profesor:** (pidió otra mejora / aprobó)
```

---

## H01 — Se pueden probar contraseñas sin límite (fuerza bruta)

- **Tipo:** Defecto · **Estado:** Verificado
- **Rama y commit:** `avances-dia-1` · "H01: límite de intentos de ingreso (RN35)"

### ANTES
- **Fecha de detección:** 30/11/2026 · **Detectado en:** auditoría
- **Mejorar en:** el ingreso (`POST /api/auth/entrada`).
- **Componente afectado:** Backend
- **Área:** ingreso
- **Porque (descripción del defecto):** no hay ningún límite de intentos.
- **Impacto:** un programa puede probar miles de contraseñas contra la cuenta de un vecino o del operador hasta adivinarla.
- **Severidad:** Crítica · **Prioridad:** Parte 1
- **Pasos para reproducir:**
  1. Registrar una cuenta.
  2. Mandar 60 contraseñas equivocadas seguidas.
  3. Mandar la contraseña correcta.
- **Resultado esperado:** después de unos pocos intentos fallidos, la cuenta se bloquea por un tiempo.
- **Resultado obtenido:** las 60 respuestas fueron `401` y la correcta entró igual (`200`).
- **Evidencia:** respuestas de la API registradas en la reproducción: 60 × `401` en 4,3 segundos y después `200` con la contraseña correcta.

### DESPUÉS
- **Fecha de corrección:** 01/12/2026 (real, del commit)
- **Cambio aplicado:** regla nueva **RN35**: con 5 contraseñas equivocadas para un mismo email en 15 minutos, ese email queda bloqueado 15 minutos y la API responde `429 DEMASIADOS_INTENTOS`. Archivos: `backend/src/domain/limitador.ts` (nuevo), `backend/src/services/auth.service.ts`, `backend/src/domain/tipos.ts`, `backend/src/domain/errores.ts`; `docs/spec.md` (RN35 y criterio en HU02), `docs/plan.md`.
- **Test que lo cubre:** `backend/tests/seguridad.test.ts`, bloque "H01 — Límite de intentos de ingreso (RN35)" (5 tests).
- **Resultado obtenido después de corregir:** antes de la corrección, 3 de esos 5 tests fallaron; después pasaron todos. Suite completa del backend: 90 de 90.
- **Evidencia:** salida de los tests registrada en `docs/mejoras.md` (90 de 90). La salida completa de la suite está en `docs/pruebas/tests-backend-mejoras.txt` desde la rama `avances-dia-1-2`.

### SEGUIMIENTO
- **Revisión previa a la muestra:** 10/12/2026 (real, en la clase)
- **Mostrado en clase el:** no se pudo mostrar el 01/12/2026; 10/12/2026 · **Respuesta del profesor:** aprobó, sin pedidos nuevos. Unido a `main` el 14/12/2026.

## H02 — Dependencias con vulnerabilidades conocidas

- **Tipo:** Defecto · **Estado:** Verificado
- **Rama y commit:** `avances-dia-1-2` · "H02: librerías sin vulnerabilidades conocidas"

### ANTES
- **Fecha de detección:** 30/11/2026 · **Detectado en:** auditoría
- **Mejorar en:** las librerías del backend y del frontend.
- **Componente afectado:** Backend y frontend (dependencias)
- **Área:** repositorio
- **Porque (descripción del defecto):** `npm audit` informa vulnerabilidades publicadas. Las que llegan a producción: `express` 4.21.2 (a través de `body-parser`, `path-to-regexp` y `qs`, ataques de denegación de servicio) y `react-router-dom` 6.30.1 (redirecciones abiertas que pueden terminar en XSS). Las demás son herramientas de desarrollo (`vitest`, `vite`, `tsx`, `esbuild`).
- **Impacto:** la API publicada queda expuesta a ataques de denegación de servicio conocidos, y el frontend, a redirecciones abiertas.
- **Severidad:** Alta · **Prioridad:** Parte 2
- **Pasos para reproducir:**
  1. Correr `npm audit` en `backend`.
  2. Correr `npm audit` en `frontend`.
- **Resultado esperado:** sin vulnerabilidades conocidas en lo que corre en producción.
- **Resultado obtenido:** backend, 11 vulnerabilidades (2 críticas, 4 altas, 5 moderadas); frontend, 8 (2 críticas, 4 altas, 2 moderadas).
- **Evidencia:** salida de `npm audit` registrada en la auditoría con esas cantidades.

### DESPUÉS
- **Fecha de corrección:** 01/12/2026 (real, del commit)
- **Cambio aplicado:** se actualizaron las librerías a la versión más chica que trae los arreglos: `express` 4.21.2 → 4.22.3, `tsx` 4.19.2 → 4.23.15, `vitest` 2.1.8 → 4.1.12, `react-router-dom` 6.30.1 → 7.18.5 y `vite` 5.4.11 → 6.4.6. Archivos: `backend/package.json`, `backend/package-lock.json`, `frontend/package.json`, `frontend/package-lock.json`. No se tocó código de la aplicación.
- **Test que lo cubre:** no lleva un test nuevo porque no cambia el comportamiento. Se comprobó con `npm audit`, los tests existentes, `npm run typecheck`, `npm run build` y un recorrido en el navegador.
- **Resultado obtenido después de corregir:** `npm audit` en 0 vulnerabilidades en el backend y en el frontend; tests del backend 90 de 90 y del frontend 5 de 5; la navegación respondió igual que antes.
- **Evidencia:** `docs/pruebas/npm-audit.txt`.

### SEGUIMIENTO
- **Revisión previa a la muestra:** 10/12/2026 (real, en la clase)
- **Mostrado en clase el:** 10/12/2026 · **Respuesta del profesor:** aprobó, sin pedidos nuevos. Unido a `main` el 14/12/2026.

## H03 — Con contraseñas de más de 72 bytes, otra contraseña también entra

- **Tipo:** Defecto · **Estado:** Verificado
- **Rama y commit:** `avances-dia-1-2` · "H03: contraseña de hasta 72 bytes (RN01)"

### ANTES
- **Fecha de detección:** 30/11/2026 · **Detectado en:** auditoría
- **Mejorar en:** el registro y el ingreso.
- **Componente afectado:** Backend
- **Área:** ingreso
- **Porque (descripción del defecto):** bcrypt solo mira los primeros 72 **bytes** de la contraseña, pero la validación cuenta **caracteres**. Una letra con tilde o una ñ ocupa 2 bytes, así que todo lo que pasa de 72 bytes se ignora.
- **Impacto:** una persona con una contraseña larga con tildes o ñ puede tener su cuenta abierta con otra contraseña que solo comparta el principio.
- **Severidad:** Alta · **Prioridad:** Parte 2
- **Pasos para reproducir:**
  1. Registrarse con 36 "ñ" seguidas de "AAAA" (40 caracteres, 76 bytes).
  2. Entrar con 36 "ñ" seguidas de "ZZZZ".
- **Resultado esperado:** solo entra la contraseña exacta.
- **Resultado obtenido:** el registro se acepta (`201`) y la otra contraseña entra (`200`).
- **Evidencia:** respuestas de la API registradas en la reproducción: `201` en el registro y `200` al entrar con la otra contraseña.

### DESPUÉS
- **Fecha de corrección:** 01/12/2026 (real, del commit)
- **Cambio aplicado:** se amplió **RN01**: la contraseña puede ocupar hasta 72 bytes. En el registro, una más larga se rechaza con un mensaje; en el ingreso, nunca se compara y cuenta como intento fallido; el operador inicial tampoco se crea con una así. Archivos: `backend/src/domain/tipos.ts`, `backend/src/services/auth.service.ts`, `frontend/src/paginas/Registro.tsx`; `docs/spec.md`, `docs/plan.md`.
- **Test que lo cubre:** `backend/tests/seguridad.test.ts`, bloque "H03 — Contraseñas de más de 72 bytes (RN01)" (4 tests).
- **Resultado obtenido después de corregir:** antes de la corrección fallaron 3 de los 4; después pasaron todos. Suite completa: 94 de 94. Comprobado a mano: 36 "ñ" + "AAAA" da `400`; 36 "ñ" (72 bytes justos) da `201`; entrar con 36 "ñ" + "ZZZZ" da `401` y con la exacta, `200`.
- **Evidencia:** salida de los tests en `docs/pruebas/tests-backend-mejoras.txt`; respuestas de la API registradas en `docs/mejoras.md`.

### SEGUIMIENTO
- **Revisión previa a la muestra:** 10/12/2026 (real, en la clase)
- **Mostrado en clase el:** 10/12/2026 · **Respuesta del profesor:** aprobó, sin pedidos nuevos. Unido a `main` el 14/12/2026.

## H04 — Registrar un pago no pide confirmación y no se puede deshacer

- **Tipo:** Defecto · **Estado:** Verificado
- **Rama y commit:** `avances-dia-1-2` · "H04: confirmación antes de registrar un pago"

### ANTES
- **Fecha de detección:** 30/11/2026 · **Detectado en:** auditoría
- **Mejorar en:** el panel del operador, pestaña "Deudores y pagos".
- **Componente afectado:** Frontend
- **Área:** experiencia de uso
- **Porque (descripción del defecto):** el campo de monto viene con la deuda completa y un solo clic en "Registrar pago" la deja en cero, sin confirmación.
- **Impacto:** si el operador se equivoca de vecino o de monto, no hay forma de deshacerlo: la deuda del vecino queda mal.
- **Severidad:** Alta · **Prioridad:** Parte 2
- **Pasos para reproducir:**
  1. Entrar como operador.
  2. Abrir "Deudores y pagos".
  3. Tocar "Registrar pago" en cualquier vecino.
- **Resultado esperado:** antes de registrar, la aplicación muestra el vecino, el monto y la deuda que queda, y pide confirmar.
- **Resultado obtenido:** el pago se registra en el acto, sin ninguna pregunta.
- **Evidencia:** mensaje que mostró la pantalla: "Pago registrado para … Deuda nueva: $0."

### DESPUÉS
- **Fecha de corrección:** 01/12/2026 (real, del commit)
- **Cambio aplicado:** al tocar "Registrar pago" aparece un recuadro con el vecino, el monto, la deuda actual, la deuda que queda y el aviso "Un pago registrado no se puede deshacer."; el pago se manda recién con "Sí, registrar pago". Archivos: `frontend/src/paginas/operador/PanelOperador.tsx`, `frontend/src/estilos.css`; criterio nuevo en HU13. Librerías nuevas solo para tests: `jsdom`, `@testing-library/react` y `@testing-library/dom`.
- **Test que lo cubre:** `frontend/src/paginas/operador/Deudores.test.tsx`, "H04 — Registrar un pago pide confirmación (HU13)" (3 tests).
- **Resultado obtenido después de corregir:** antes de la corrección fallaron los 3; después pasaron. Frontend: 8 de 8. Comprobado a mano: con $300 de deuda y monto $200, el recuadro mostró "Deuda actual: $300. Deuda que queda: $100." y al confirmar, "Pago registrado para … Deuda nueva: $100."
- **Evidencia:** salida de los tests en `docs/pruebas/tests-frontend-mejoras.txt`; mensajes de la pantalla registrados en `docs/mejoras.md`.

### SEGUIMIENTO
- **Revisión previa a la muestra:** 10/12/2026 (real, en la clase)
- **Mostrado en clase el:** 10/12/2026 · **Respuesta del profesor:** aprobó, sin pedidos nuevos. Unido a `main` el 14/12/2026.

## H05 — Faltan las cabeceras de seguridad (frontend y API)

- **Tipo:** Defecto · **Estado:** Verificado
- **Rama y commit:** `avances-dia-2-3` · "H05, H06 y H07: cabeceras de seguridad, límite de cuentas nuevas (RN36) y tiempos parejos al entrar"

### ANTES
- **Fecha de detección:** 30/11/2026 · **Detectado en:** auditoría
- **Mejorar en:** la configuración de Netlify (frontend) y la API.
- **Componente afectado:** Despliegue (Netlify) y backend
- **Área:** repositorio (cabeceras de seguridad)
- **Porque (descripción del defecto):** la versión publicada no manda `X-Frame-Options` ni `Content-Security-Policy`, ni `X-Content-Type-Options` ni `Referrer-Policy`.
- **Impacto:** otra página puede mostrar la aplicación dentro de un marco y engañar al usuario para que toque botones (clickjacking).
- **Severidad:** Media · **Prioridad:** Parte 3
- **Pasos para reproducir:**
  1. Pedir las cabeceras de `https://rodabarrio.netlify.app`.
  2. Pedir las cabeceras de `https://rodabarrio-api.onrender.com/api/salud`.
- **Resultado esperado:** las cabeceras básicas presentes en las dos.
- **Resultado obtenido:** Netlify solo manda `Strict-Transport-Security`; la API, ninguna de seguridad.
- **Evidencia:** cabeceras de las respuestas de la versión publicada, registradas en la auditoría. Además, captura del 14/12/2026 a las 17:32 en la versión original publicada (https://rodabarrio-original.netlify.app/estaciones), tomada por Juan en la clase con las herramientas de Chrome (pestaña Network, con "Disable cache"): entre las cabeceras de respuesta de la página solo está `Strict-Transport-Security`; no aparecen `Content-Security-Policy`, `X-Frame-Options`, `X-Content-Type-Options` ni `Referrer-Policy`. Archivo: `docs/pruebas/evidencias/H05-antes-original-pagina-sin-cabeceras.png`.

### DESPUÉS
- **Fecha de corrección:** 01/12/2026 (real, del commit)
- **Cambio aplicado:** la API agrega a todas las respuestas `X-Content-Type-Options`, `X-Frame-Options`, `Referrer-Policy`, `Content-Security-Policy` y `Cache-Control` (`backend/src/http/cabeceras.ts`, nuevo). El frontend tiene el archivo `frontend/public/_headers`, que Netlify lee al publicar.
- **Test que lo cubre:** `backend/tests/seguridad.test.ts`, "H05 — Cabeceras de seguridad de la API"; `frontend/src/cabeceras.test.ts` (3 tests).
- **Resultado obtenido después de corregir:** antes de la corrección fallaron; después pasaron. La API local manda las cinco cabeceras y el frontend compilado, servido con las cabeceras de Netlify, funcionó en todas las pantallas sin errores en la consola. Una página ajena que intentó mostrarlo dentro de un marco quedó bloqueada.
- **Evidencia:** salida de los tests en `docs/pruebas/`. Comprobado en la versión publicada el 14/12/2026: la API (`https://rodabarrio-api.onrender.com/api/salud`) responde con `Content-Security-Policy: default-src 'none'; frame-ancestors 'none'`, `X-Content-Type-Options: nosniff` y `X-Frame-Options: DENY`, y la página (`https://rodabarrio.netlify.app`) con `Content-Security-Policy` (su `connect-src` incluye la API publicada), `Strict-Transport-Security`, `X-Content-Type-Options: nosniff` y `X-Frame-Options: DENY`. Desde la página publicada la API responde con `Access-Control-Allow-Origin: https://rodabarrio.netlify.app`. Captura del 14/12/2026 a las 17:32 en la versión mejorada publicada (https://rodabarrio-mejorada.netlify.app/estaciones), tomada por Juan en la clase de la misma forma: la página responde con `Content-Security-Policy` (termina en `frame-ancestors 'none'`), `Permissions-Policy`, `Referrer-Policy: strict-origin-when-cross-origin`, `Strict-Transport-Security`, `X-Content-Type-Options: nosniff` y `X-Frame-Options: DENY`. Archivo: `docs/pruebas/evidencias/H05-despues-mejorada-pagina-con-cabeceras.png`. Nota: sin "Disable cache", Chrome mostraba la respuesta corta de Netlify (304, "no cambió"), que no repite estas cabeceras; por eso las capturas se sacaron con la caché desactivada.

### SEGUIMIENTO
- **Revisión previa a la muestra:** 14/12/2026 (real, en la clase)
- **Mostrado en clase el:** 14/12/2026 · **Respuesta del profesor:** aprobó, sin pedidos nuevos. Unido a `main` el 14/12/2026.

## H06 — Se pueden crear cuentas sin límite

- **Tipo:** Defecto · **Estado:** Verificado
- **Rama y commit:** `avances-dia-2-3` · "H05, H06 y H07: cabeceras de seguridad, límite de cuentas nuevas (RN36) y tiempos parejos al entrar"

### ANTES
- **Fecha de detección:** 30/11/2026 · **Detectado en:** auditoría
- **Mejorar en:** el registro (`POST /api/auth/registro`).
- **Componente afectado:** Backend
- **Área:** ingreso
- **Porque (descripción del defecto):** no hay límite de cuentas nuevas.
- **Impacto:** un programa puede llenar la base de datos de cuentas falsas.
- **Severidad:** Media · **Prioridad:** Parte 3
- **Pasos para reproducir:**
  1. Crear 30 cuentas seguidas desde el mismo lugar.
- **Resultado esperado:** un límite de cuentas nuevas por dirección de red en un lapso.
- **Resultado obtenido:** las 30 se crearon (`201`) en 2,1 segundos.
- **Evidencia:** respuestas de la API registradas en la reproducción: 30 × `201` en 2,1 segundos.

### DESPUÉS
- **Fecha de corrección:** 01/12/2026 (real, del commit)
- **Cambio aplicado:** regla nueva **RN36**: desde una misma conexión, como máximo 20 intentos de crear cuenta por hora; al llegar a 20, `429 DEMASIADOS_REGISTROS` durante 60 minutos. La API usa `trust proxy` = 1 en producción (configurable con `TRUST_PROXY`). Archivos: `backend/src/services/auth.service.ts`, `backend/src/routes/rutas.ts`, `backend/src/app.ts`, `backend/src/config.ts`, `backend/src/server.ts`, `backend/src/domain/tipos.ts`, `backend/.env.example`, `backend/tests/entorno.ts`; `docs/spec.md`, `docs/plan.md`, `README.md`.
- **Test que lo cubre:** `backend/tests/seguridad.test.ts`, "H06 — Límite de cuentas nuevas por conexión (RN36)" (3 tests).
- **Resultado obtenido después de corregir:** antes de la corrección fallaron 2 de los 3; después pasaron los 3. Comprobado a mano: 30 registros seguidos desde una conexión que ya había creado 5 cuentas dieron 15 `201` y 15 `429`.
- **Evidencia:** salida de los tests en `docs/pruebas/tests-backend-mejoras.txt`.
- **Comprobación en la versión publicada (14/12/2026, la corrió Claude a pedido de Juan, desde la PC de Juan):** con el script `docs/pruebas/h06-limite-cuentas.ps1`, 22 intentos seguidos de crear la cuenta `h06.prueba@example.com` (el primero la crea y los demás chocan con el email ya registrado, que también cuentan para RN36):
  - Original (17:50): 1 × `201` y 21 × `409`, sin límite, como se esperaba. Salida: `docs/pruebas/h06-original-2026-12-14-1750.txt`.
  - Mejorada (17:51): 1 × `201` y 21 × `409`, **sin ningún `429`**: en Render el límite **no se aplicó**. Salida: `docs/pruebas/h06-mejorada-2026-12-14-1751.txt`. La API mejorada sí tenía publicada esta parte (responde con las cabeceras de H05, que están en el mismo commit). Se anotó como hallazgo nuevo, **H19**, sin corregirlo.
  - La prueba con un `X-Forwarded-For` falso (`docs/pruebas/h06-mejorada-encabezado-falso-2026-12-14-1751.txt`, 3 × `409`) no sirve como comprobación mientras el límite no se aplique.
  - Con `TRUST_PROXY` = 3 cargado en Render (corrección de H19), el mismo día a las 18:41 el límite sí se aplicó: 20 × `409` y en el intento 21 `429`, aunque cada intento llevaba una dirección falsa distinta.

### SEGUIMIENTO
- **Revisión previa a la muestra:** 14/12/2026 (real, en la clase)
- **Mostrado en clase el:** 14/12/2026 · **Respuesta del profesor:** aprobó, sin pedidos nuevos. Unido a `main` el 14/12/2026.

## H07 — El tiempo de respuesta revela qué emails tienen cuenta

- **Tipo:** Defecto · **Estado:** Verificado
- **Rama y commit:** `avances-dia-2-3` · "H05, H06 y H07: cabeceras de seguridad, límite de cuentas nuevas (RN36) y tiempos parejos al entrar"

### ANTES
- **Fecha de detección:** 30/11/2026 · **Detectado en:** auditoría
- **Mejorar en:** el ingreso.
- **Componente afectado:** Backend
- **Área:** ingreso
- **Porque (descripción del defecto):** si el email existe, el servidor compara la contraseña con bcrypt (lento); si no existe, responde enseguida.
- **Impacto:** midiendo el tiempo se sabe qué emails están registrados, aunque el mensaje sea el mismo.
- **Severidad:** Media · **Prioridad:** Parte 3
- **Pasos para reproducir:**
  1. Medir 15 ingresos fallidos con un email registrado.
  2. Medir 15 ingresos fallidos con un email inexistente.
- **Resultado esperado:** tiempos parecidos en los dos casos.
- **Resultado obtenido:** mediana de 70,1 ms con email registrado y 1,1 ms con email inexistente.
- **Evidencia:** medición registrada en la auditoría (medianas de 70,1 ms y 1,1 ms).

### DESPUÉS
- **Fecha de corrección:** 01/12/2026 (real, del commit)
- **Cambio aplicado:** el ingreso compara siempre una contraseña con bcrypt; si el email no existe, compara contra un hash de relleno. Archivo: `backend/src/services/auth.service.ts` (`entrar`).
- **Test que lo cubre:** `backend/tests/seguridad.test.ts`, "H07 — El tiempo de respuesta no revela qué emails tienen cuenta".
- **Resultado obtenido después de corregir:** antes de la corrección falló; después pasó. Misma medición de la auditoría: mediana de 70,3 ms con email registrado y 70,2 ms con email inexistente.
- **Evidencia:** salida de los tests en `docs/pruebas/tests-backend-mejoras.txt`; medición registrada en `docs/mejoras.md`.

### SEGUIMIENTO
- **Revisión previa a la muestra:** 14/12/2026 (real, en la clase)
- **Mostrado en clase el:** 14/12/2026 · **Respuesta del profesor:** aprobó, sin pedidos nuevos. Unido a `main` el 14/12/2026.

## H08 — "Salir" no cierra la sesión en el servidor

- **Tipo:** Defecto · **Estado:** Verificado
- **Rama y commit:** `avances-dia-3-4` · "H08, H09 y H10: salir cierra la sesión (RN37), sesión vencida y servidor dormido"

### ANTES
- **Fecha de detección:** 30/11/2026 · **Detectado en:** auditoría
- **Mejorar en:** el cierre de sesión.
- **Componente afectado:** Backend, base de datos y frontend
- **Área:** ingreso
- **Porque (descripción del defecto):** "Salir" solo borra el token del navegador.
- **Impacto:** si alguien copió el token antes (por ejemplo, en una computadora compartida), le sigue sirviendo hasta 8 horas.
- **Severidad:** Media · **Prioridad:** Parte 4
- **Pasos para reproducir:**
  1. Entrar y guardar el token.
  2. Tocar "Salir".
  3. Usar el token guardado en `GET /api/yo`.
- **Resultado esperado:** después de salir, ese token deja de servir (`401`).
- **Resultado obtenido:** `GET /api/yo` con ese token responde `200`.
- **Evidencia:** respuesta de la API registrada en la reproducción: `200` con el token después de salir.

### DESPUÉS
- **Fecha de corrección:** 01/12/2026 (real, del commit)
- **Cambio aplicado:** regla nueva **RN37**: "Salir" cierra la sesión también en el servidor, en todos los dispositivos. Columna nueva `usuarios.sesion_version` (migración `backend/migrations/003_sesion_version.sql`) y ruta nueva `POST /api/auth/salida`. Archivos: `backend/src/repositories/usuarios.repository.ts`, `backend/src/services/auth.service.ts`, `backend/src/http/auth.ts`, `backend/src/routes/rutas.ts`; `frontend/src/App.tsx`, `frontend/src/api/endpoints.ts`, `frontend/src/api/cliente.ts`; `docs/spec.md`, `docs/plan.md`.
- **Test que lo cubre:** `backend/tests/seguridad.test.ts`, "H08 — 'Salir' cierra la sesión en el servidor (RN37)" (4 tests); `frontend/src/sesionVencida.test.tsx`, "H08 — 'Salir' avisa al servidor (RN37)".
- **Resultado obtenido después de corregir:** antes de la corrección fallaron 3 de los 4 del backend y el del frontend; después pasaron todos. Comprobado a mano: `GET /api/yo` antes de salir, `200`; salir, `204`; el mismo token después, `401`.
- **Evidencia:** salida de los tests en `docs/pruebas/`; respuestas de la API registradas en `docs/mejoras.md`. Comprobado en la versión mejorada publicada el 14/12/2026 a las 19:01, con la cuenta de prueba que ya existía (`h06.prueba@example.com`, sin crear ninguna nueva): entrar, `200`; `GET /api/yo`, `200`; salir, `204`; el mismo token, `401 SIN_SESION`. Salida: `docs/pruebas/h08-mejorada-2026-12-14-1901.txt`. En la versión principal se comprobó de forma indirecta: la API corre las migraciones al arrancar y no arranca si alguna falla, y está funcionando con el código de H08 desde que se unió a `main` el 14/12/2026.

### SEGUIMIENTO
- **Revisión previa a la muestra:** 14/12/2026 (real, en la clase)
- **Mostrado en clase el:** 14/12/2026 · **Respuesta del profesor:** aprobó, sin pedidos nuevos. Unido a `main` el 14/12/2026.

## H09 — Con la sesión vencida, la pantalla sigue mostrando al usuario adentro

- **Tipo:** Defecto · **Estado:** Verificado
- **Rama y commit:** `avances-dia-3-4` · "H08, H09 y H10: salir cierra la sesión (RN37), sesión vencida y servidor dormido"

### ANTES
- **Fecha de detección:** 30/11/2026 · **Detectado en:** auditoría
- **Mejorar en:** el frontend, cuando la API responde que la sesión no sirve.
- **Componente afectado:** Frontend
- **Área:** experiencia de uso
- **Porque (descripción del defecto):** la pantalla dice "Tenés que entrar para hacer esto." pero el encabezado sigue mostrando el nombre y el menú del usuario, y no lo lleva a entrar de nuevo.
- **Impacto:** el vecino o el operador no entienden por qué no pueden hacer nada y no tienen un camino para volver a entrar.
- **Severidad:** Media · **Prioridad:** Parte 4
- **Pasos para reproducir:**
  1. Iniciar sesión.
  2. Cambiar el token guardado en el navegador por uno inválido (o esperar las 8 horas).
  3. Abrir "Mi actividad".
- **Resultado esperado:** se cierra la sesión sola y se va a "Entrar" con un aviso de que venció.
- **Resultado obtenido:** mensaje de error, pero el encabezado muestra "Prueba Interfaz · Salir".
- **Evidencia:** texto de la pantalla registrado en la reproducción: "Tenés que entrar para hacer esto." con el encabezado "Prueba Interfaz · Salir".

### DESPUÉS
- **Fecha de corrección:** 01/12/2026 (real, del commit)
- **Cambio aplicado:** con un `401 SIN_SESION` la sesión se cierra sola y "Entrar" muestra "Tu sesión venció o se cerró. Entrá de nuevo para seguir."; una sesión guardada vencida no se usa; al entrar de nuevo vuelve a la pantalla anterior. Archivos: `frontend/src/api/cliente.ts`, `frontend/src/sesion.tsx`, `frontend/src/componentes/Comunes.tsx`, `frontend/src/paginas/Entrar.tsx`, `frontend/src/pruebas/preparar.ts`, `frontend/vite.config.ts`; criterio nuevo en HU02.
- **Test que lo cubre:** `frontend/src/sesionVencida.test.tsx`, "H09 — Sesión vencida" (4 tests).
- **Resultado obtenido después de corregir:** antes de la corrección fallaron 3 de los 4; después pasaron los 4. Comprobado a mano: al cerrar la sesión desde afuera, "Mi actividad" llevó a "Entrar" con el aviso y al entrar volvió a "Mi actividad".
- **Evidencia:** salida de los tests en `docs/pruebas/tests-frontend-mejoras.txt`.

### SEGUIMIENTO
- **Revisión previa a la muestra:** 14/12/2026 (real, en la clase)
- **Mostrado en clase el:** 14/12/2026 · **Respuesta del profesor:** aprobó, sin pedidos nuevos. Unido a `main` el 14/12/2026.

## H10 — Con el servidor dormido, solo dice "Cargando…" sin explicar

- **Tipo:** Defecto · **Estado:** Verificado
- **Rama y commit:** `avances-dia-3-4` · "H08, H09 y H10: salir cierra la sesión (RN37), sesión vencida y servidor dormido"

### ANTES
- **Fecha de detección:** 30/11/2026 · **Detectado en:** auditoría
- **Mejorar en:** el frontend, mientras espera respuestas.
- **Componente afectado:** Frontend (con el servidor de Render en plan gratuito)
- **Área:** errores
- **Porque (descripción del defecto):** el plan gratuito de Render "duerme" la API y el primer pedido puede tardar casi un minuto; mientras tanto la pantalla solo dice "Cargando…".
- **Impacto:** la aplicación parece colgada y el usuario puede abandonarla o recargar sin necesidad.
- **Severidad:** Media · **Prioridad:** Parte 4
- **Pasos para reproducir:**
  1. Demorar 25 segundos las respuestas de la API.
  2. Abrir "Estaciones".
- **Resultado esperado:** después de unos segundos, un aviso de que el servidor se está despertando y puede tardar hasta un minuto.
- **Resultado obtenido:** a los 12 segundos la pantalla sigue diciendo solo "Cargando…".
- **Evidencia:** texto de la pantalla a los 12 segundos, registrado en la reproducción: "Cargando…". Además, captura del 14/12/2026 a las 16:45 en la versión original publicada (https://rodabarrio-original.netlify.app/estaciones), tomada por Juan en la clase con el servidor en reposo: la pantalla solo muestra "Cargando…", sin ningún aviso. Archivo: `docs/pruebas/evidencias/H10-antes-original-solo-cargando.png`.

### DESPUÉS
- **Fecha de corrección:** 01/12/2026 (real, del commit)
- **Cambio aplicado:** si una respuesta tarda más de 5 segundos, aparece el aviso "El servidor se está despertando…", también en "Entrar" y "Crear cuenta". Archivos: `frontend/src/componentes/Comunes.tsx`, `frontend/src/paginas/Entrar.tsx`, `frontend/src/paginas/Registro.tsx`.
- **Test que lo cubre:** `frontend/src/servidorLento.test.tsx` (2 tests, con un reloj simulado).
- **Resultado obtenido después de corregir:** antes de la corrección fallaron los dos; después pasaron. Comprobado a mano con 25 segundos de demora: a los 2 segundos solo "Cargando…"; a los 6,5 segundos, el aviso.
- **Evidencia:** salida de los tests en `docs/pruebas/tests-frontend-mejoras.txt`. Además, captura del 14/12/2026 a las 17:01 en la versión mejorada publicada (https://rodabarrio-mejorada.netlify.app/estaciones), tomada por Juan en la clase con el servidor en reposo: debajo de "Cargando…" aparece "El servidor se está despertando: cuando nadie lo usa por un rato se duerme, y la primera respuesta puede tardar hasta un minuto. No hace falta recargar la página." Archivo: `docs/pruebas/evidencias/H10-despues-mejorada-aviso-servidor.png`.

### SEGUIMIENTO
- **Revisión previa a la muestra:** 14/12/2026 (real, en la clase)
- **Mostrado en clase el:** 14/12/2026 · **Respuesta del profesor:** aprobó, sin pedidos nuevos. Unido a `main` el 14/12/2026.

## H11 — Se acepta una fecha de nacimiento imposible (1800)

- **Tipo:** Defecto · **Estado:** Corregido
- **Rama y commit:** `avances-dia-4-5` · "H11 a H15: fecha posible, confirmación al cancelar, títulos, historial e ícono"

### ANTES
- **Fecha de detección:** 30/11/2026 · **Detectado en:** auditoría
- **Mejorar en:** el registro.
- **Componente afectado:** Backend
- **Área:** validación
- **Porque (descripción del defecto):** la fecha de nacimiento no tiene límite hacia atrás.
- **Impacto:** se puede crear una cuenta de 226 años, lo que vuelve poco confiable el dato de la edad.
- **Severidad:** Baja · **Prioridad:** Parte 5
- **Pasos para reproducir:**
  1. Registrarse con fecha de nacimiento 1800-01-01.
- **Resultado esperado:** el registro se rechaza con un mensaje en la fecha.
- **Resultado obtenido:** `201`, y "Mi actividad" informa 226 años.
- **Evidencia:** respuesta de la API (`201`) y edad mostrada en "Mi actividad" (226 años), registradas en la reproducción.

### DESPUÉS
- **Fecha de corrección:** 01/12/2026 (real, del commit)
- **Cambio aplicado:** se amplió **RN01**: como máximo 120 años; una fecha más vieja da `400` con "Revisá la fecha de nacimiento: no puede ser de hace más de 120 años." Archivos: `backend/src/domain/edad.ts`, `backend/src/services/auth.service.ts`; `docs/spec.md`, `docs/plan.md`.
- **Test que lo cubre:** `backend/tests/auth.test.ts`, "H11 — Fecha de nacimiento posible (RN01)" (2 tests).
- **Resultado obtenido después de corregir:** antes de la corrección fallaron los dos; después pasaron. Comprobado a mano: 01/01/1800 da `400` con el mensaje; 15/06/1950 da `201`.
- **Evidencia:** salida de los tests en `docs/pruebas/tests-backend-mejoras.txt`.

### SEGUIMIENTO
- **Revisión previa a la muestra:** — (la clase del 15/12/2026 se suspendió)
- **Mostrado en clase el:** sin muestra en clase: la clase del 15/12/2026 se suspendió y el proyecto se entrega por Classroom · **Respuesta del profesor:** — · Unido a `main` el 14/12/2026 sin aprobación del profesor, por decisión de Juan (ver «Cambios de cronograma»).

## H12 — Cancelar una reserva no pide confirmación

- **Tipo:** Defecto · **Estado:** Corregido
- **Rama y commit:** `avances-dia-4-5` · "H11 a H15: fecha posible, confirmación al cancelar, títulos, historial e ícono"

### ANTES
- **Fecha de detección:** 30/11/2026 · **Detectado en:** auditoría
- **Mejorar en:** "Mi actividad", botón "Cancelar reserva".
- **Componente afectado:** Frontend
- **Área:** experiencia de uso
- **Porque (descripción del defecto):** "Cancelar reserva" cancela sin pedir confirmación.
- **Impacto:** un toque sin querer cancela la reserva, y el vehículo puede quedar para otra persona.
- **Severidad:** Baja · **Prioridad:** Parte 5
- **Pasos para reproducir:**
  1. Reservar un vehículo.
  2. Tocar "Cancelar reserva".
- **Resultado esperado:** pide confirmar antes de cancelar.
- **Resultado obtenido:** se cancela en el acto.
- **Evidencia:** captura del 09/12/2026 en la versión original publicada (https://rodabarrio-original.netlify.app/mi-actividad), tomada por Juan: después de tocar "Cancelar reserva" la pantalla muestra directamente "Cancelaste la reserva.", sin ningún recuadro de confirmación antes. Archivo: `docs/pruebas/evidencias/H12-antes-cancelar-sin-confirmacion.png`.

### DESPUÉS
- **Fecha de corrección:** 01/12/2026 (real, del commit)
- **Cambio aplicado:** "Cancelar reserva" muestra un recuadro con "Sí, cancelar reserva" y "No, mantenerla". El recuadro es el mismo componente que el de los pagos (H04), que pasó a ser común (`Confirmacion`). Archivos: `frontend/src/componentes/Comunes.tsx`, `frontend/src/paginas/MiActividad.tsx`, `frontend/src/paginas/operador/PanelOperador.tsx`; criterio nuevo en HU05.
- **Test que lo cubre:** `frontend/src/detallesDeUso.test.tsx`, "H12 — Cancelar una reserva pide confirmación" (2 tests).
- **Resultado obtenido después de corregir:** antes de la corrección fallaron los dos; después pasaron. Comprobado a mano: "No, mantenerla" dejó la reserva y "Sí, cancelar reserva" la canceló ("Cancelaste la reserva.").
- **Evidencia:** salida de los tests en `docs/pruebas/tests-frontend-mejoras.txt`.

### SEGUIMIENTO
- **Revisión previa a la muestra:** — (la clase del 15/12/2026 se suspendió)
- **Mostrado en clase el:** sin muestra en clase: la clase del 15/12/2026 se suspendió y el proyecto se entrega por Classroom · **Respuesta del profesor:** — · Unido a `main` el 14/12/2026 sin aprobación del profesor, por decisión de Juan (ver «Cambios de cronograma»).

## H13 — El título de la pestaña es siempre el mismo

- **Tipo:** Defecto · **Estado:** Corregido
- **Rama y commit:** `avances-dia-4-5` · "H11 a H15: fecha posible, confirmación al cancelar, títulos, historial e ícono"

### ANTES
- **Fecha de detección:** 30/11/2026 · **Detectado en:** auditoría
- **Mejorar en:** el frontend.
- **Componente afectado:** Frontend
- **Área:** celular y accesibilidad
- **Porque (descripción del defecto):** todas las pantallas se llaman "RodaBarrio".
- **Impacto:** con varias pestañas abiertas, o con un lector de pantalla, no se sabe en qué pantalla se está.
- **Severidad:** Baja · **Prioridad:** Parte 5
- **Pasos para reproducir:**
  1. Abrir "Estaciones" y mirar el título de la pestaña.
  2. Abrir "Panel del operador" y mirar el título de la pestaña.
- **Resultado esperado:** el nombre de la pantalla en el título.
- **Resultado obtenido:** "RodaBarrio" en las dos.
- **Evidencia:** título de la pestaña registrado en la reproducción: "RodaBarrio" en las dos pantallas.

### DESPUÉS
- **Fecha de corrección:** 01/12/2026 (real, del commit)
- **Cambio aplicado:** cada pantalla pone su nombre en la pestaña, por ejemplo "Estaciones · RodaBarrio" o "Panel del operador · RodaBarrio". Archivos: `frontend/src/componentes/Comunes.tsx` (`useTitulo`), cada pantalla de `frontend/src/paginas/` y `frontend/src/App.tsx`.
- **Test que lo cubre:** `frontend/src/detallesDeUso.test.tsx`, "H13 — El título de la pestaña dice en qué pantalla se está" (5 pantallas).
- **Resultado obtenido después de corregir:** antes de la corrección fallaron las 5; después pasaron. Comprobado a mano en el navegador.
- **Evidencia:** salida de los tests en `docs/pruebas/tests-frontend-mejoras.txt`.

### SEGUIMIENTO
- **Revisión previa a la muestra:** — (la clase del 15/12/2026 se suspendió)
- **Mostrado en clase el:** sin muestra en clase: la clase del 15/12/2026 se suspendió y el proyecto se entrega por Classroom · **Respuesta del profesor:** — · Unido a `main` el 14/12/2026 sin aprobación del profesor, por decisión de Juan (ver «Cambios de cronograma»).

## H14 — El historial muestra 100 viajes como máximo y no avisa

- **Tipo:** Defecto · **Estado:** Corregido
- **Rama y commit:** `avances-dia-4-5` · "H11 a H15: fecha posible, confirmación al cancelar, títulos, historial e ícono"

### ANTES
- **Fecha de detección:** 30/11/2026 · **Detectado en:** auditoría (lectura del código). El mismo corte en los pagos se detectó al corregirlo.
- **Mejorar en:** "Historial" (`GET /api/yo/historial`).
- **Componente afectado:** Backend y frontend
- **Área:** experiencia de uso
- **Porque (descripción del defecto):** la consulta trae como máximo los últimos 100 viajes y la pantalla no indica el corte.
- **Impacto:** un vecino con más de 100 viajes ve una lista incompleta sin saberlo.
- **Severidad:** Baja · **Prioridad:** Parte 5
- **Pasos para reproducir:**
  1. Leer `viajesRepo.finalizadosDe`, que tiene `LIMIT 100`.
  2. Abrir la pantalla de historial, que no indica el corte.
- **Resultado esperado:** paginar o avisar que se muestran los últimos 100.
- **Resultado obtenido:** el corte es silencioso.
- **Evidencia:** la consulta con `LIMIT 100` en `backend/src/repositories/viajes.repository.ts`.

### DESPUÉS
- **Fecha de corrección:** 01/12/2026 (real, del commit)
- **Cambio aplicado:** `GET /api/yo/historial` devuelve además `totalViajes` y `totalPagos`, y la pantalla avisa "Se muestran los últimos 100 de 150 viajes…" cuando hay más. Lo mismo para los pagos. Archivos: `backend/src/services/yo.service.ts`, `backend/src/repositories/viajes.repository.ts`, `backend/src/repositories/cuentas.repository.ts`, `frontend/src/paginas/Historial.tsx`, `frontend/src/api/endpoints.ts`; criterio nuevo en HU08, `docs/plan.md`.
- **Test que lo cubre:** `backend/tests/viajes.test.ts`, "H14"; `frontend/src/detallesDeUso.test.tsx`, "H14" (2 tests).
- **Resultado obtenido después de corregir:** antes de la corrección fallaron el del backend y el primero del frontend; después pasaron. Con 101 viajes y 101 pagos, la respuesta trae 100 de cada uno y los totales 101.
- **Evidencia:** salida de los tests en `docs/pruebas/`.

### SEGUIMIENTO
- **Revisión previa a la muestra:** — (la clase del 15/12/2026 se suspendió)
- **Mostrado en clase el:** sin muestra en clase: la clase del 15/12/2026 se suspendió y el proyecto se entrega por Classroom · **Respuesta del profesor:** — · Unido a `main` el 14/12/2026 sin aprobación del profesor, por decisión de Juan (ver «Cambios de cronograma»).

## H15 — La aplicación no tiene ícono de pestaña

- **Tipo:** Defecto · **Estado:** Corregido
- **Rama y commit:** `avances-dia-4-5` · "H11 a H15: fecha posible, confirmación al cancelar, títulos, historial e ícono"

### ANTES
- **Fecha de detección:** 01/12/2026 · **Detectado en:** al corregir H02 (no estaba en la auditoría). Se anotó como hallazgo nuevo sin corregirlo en ese momento.
- **Mejorar en:** el frontend (`index.html` y `public/`).
- **Componente afectado:** Frontend
- **Área:** experiencia de uso
- **Porque (descripción del defecto):** el navegador pide `/favicon.ico` en cada carga y recibe `404`.
- **Impacto:** la pestaña y los favoritos muestran el ícono genérico, y la consola del navegador muestra un error en cada pantalla.
- **Severidad:** Baja · **Prioridad:** Parte 5
- **Pasos para reproducir:**
  1. Abrir la aplicación con la consola del navegador abierta.
- **Resultado esperado:** un ícono propio y la consola sin errores.
- **Resultado obtenido:** error `404` al pedir el ícono.
- **Evidencia:** mensajes de la consola del navegador: `404 GET /favicon.ico` y "Failed to load resource".

### DESPUÉS
- **Fecha de corrección:** 01/12/2026 (real, del commit)
- **Cambio aplicado:** ícono nuevo `frontend/public/favicon.svg` (una bicicleta blanca sobre el verde de la aplicación) y `<link rel="icon">` en `frontend/index.html`.
- **Test que lo cubre:** `frontend/src/detallesDeUso.test.tsx`, "H15" (2 tests).
- **Resultado obtenido después de corregir:** antes de la corrección fallaron los dos; después pasaron. `GET /favicon.svg` responde `200 image/svg+xml` y la consola ya no muestra errores.
- **Evidencia:** salida de los tests en `docs/pruebas/tests-frontend-mejoras.txt`.

### SEGUIMIENTO
- **Revisión previa a la muestra:** — (la clase del 15/12/2026 se suspendió)
- **Mostrado en clase el:** sin muestra en clase: la clase del 15/12/2026 se suspendió y el proyecto se entrega por Classroom · **Respuesta del profesor:** — · Unido a `main` el 14/12/2026 sin aprobación del profesor, por decisión de Juan (ver «Cambios de cronograma»).

## H16 — Vocabulario técnico en el Proyecto de mejora

- **Tipo:** Pedido del profesor · **Estado:** Verificado
- **Rama y commit:** `avances-dia-1` · "H16 y H17: pedidos del profesor del 01/12 (vocabulario técnico y registro de antes y después)"

### ANTES
- **Fecha de detección:** 01/12/2026 · **Detectado en:** clase (pedido del profesor)
- **Mejorar en:** el documento "RodaBarrio - Proyecto de mejora (Guía de Proyectos de PP)".
- **Componente afectado:** Documentación (no es un componente del sistema)
- **Área:** documentación
- **Porque (descripción):** el documento usa un vocabulario coloquial ("fallas", "gravedad", "romperlo", "comprobar a mano") en lugar de la terminología de testing y calidad de software.
- **Impacto:** el documento se lee menos profesional y no usa los términos que se esperan en la especialidad.
- **Severidad:** — (no es un defecto) · **Prioridad:** Parte 11, primera en la cola
- **Pasos para reproducir:** no corresponde.
- **Resultado esperado:** el documento usa terminología estándar (defecto, severidad, prioridad, caso de prueba, resultado esperado y obtenido, pasos para reproducir, regresión, cobertura) sin cambiar el sentido del texto.
- **Resultado obtenido:** vocabulario coloquial.
- **Evidencia:** las versiones "Avances día 1" a "Avances día 4-5" del documento, que no se modificaron.

### DESPUÉS
- **Fecha de corrección:** 01/12/2026 (real)
- **Cambio aplicado:** versión nueva del documento, "Avances día 5-6", con vocabulario técnico, los títulos de los pasos con mayúscula inicial ("Paso 1: Definición del problema") y correcciones de tipeo. Las cinco versiones anteriores quedaron sin cambios. El documento está fuera del repositorio: `Mejoras/Avances día 5-6/RodaBarrio - Proyecto de mejora (Guía de Proyectos de PP).pdf`, generado desde `Mejoras/fuentes/src/Proyecto-mejoras-dia-5-6.md`.
- **Test que lo cubre:** no corresponde (documentación). Se verificó el índice del PDF: 10 entradas, 0 con error.
- **Resultado obtenido después de corregir:** documento de 15 páginas con la terminología técnica.
- **Evidencia:** el PDF nuevo y la salida de la verificación del índice.

### SEGUIMIENTO
- **Revisión previa a la muestra:** 10/12/2026 (real, en la clase)
- **Mostrado en clase el:** 10/12/2026 · **Respuesta del profesor:** aprobó, sin pedidos nuevos. Unido a `main` el 14/12/2026.

## H17 — Registro de antes y después de cada hallazgo

- **Tipo:** Pedido del profesor · **Estado:** Verificado
- **Rama y commit:** `avances-dia-1` · "H16 y H17: pedidos del profesor del 01/12 (vocabulario técnico y registro de antes y después)"

### ANTES
- **Fecha de detección:** 01/12/2026 · **Detectado en:** clase (pedido del profesor)
- **Mejorar en:** el registro de hallazgos (`docs/testing/hallazgos.md`) y los comandos `/auditar`, `/mejora`, `/muestra` y `/profe`.
- **Componente afectado:** Documentación y flujo de trabajo (no es un componente del sistema)
- **Área:** documentación
- **Porque (descripción):** el registro no separaba cómo estaba cada error y a qué afectaba (antes) de cómo quedó corregido (después), ni registraba las fechas.
- **Impacto:** no se veía el avance del proyecto a lo largo del tiempo.
- **Severidad:** — (no es un defecto) · **Prioridad:** Parte 11, primera en la cola
- **Pasos para reproducir:** no corresponde.
- **Resultado esperado:** cada hallazgo con ANTES, DESPUÉS y fechas, y un resumen del avance por fecha.
- **Resultado obtenido:** `hallazgos.md` tenía solo la plantilla, sin fechas ni separación entre antes y después; los hallazgos estaban solo en `docs/mejoras.md`.
- **Evidencia:** la versión anterior de este archivo en el historial de Git (commit "Plan de testing: plan de trabajo, hallazgos y comandos").

### DESPUÉS
- **Fecha de corrección:** 01/12/2026 (real, del commit)
- **Cambio aplicado:** este archivo, con el formato ANTES / DESPUÉS / SEGUIMIENTO, el resumen y el avance por fecha; H01 a H15 pasados al formato nuevo desde `docs/mejoras.md` (sin cambiar su número ni su contenido técnico). Los comandos `/auditar`, `/mejora`, `/muestra` y `/profe` y la regla 2 de `CLAUDE.md` ahora usan este formato.
- **Test que lo cubre:** no corresponde (documentación).
- **Resultado obtenido después de corregir:** los 17 hallazgos con su antes, su después y sus fechas.
- **Evidencia:** este archivo y el commit indicado.

### SEGUIMIENTO
- **Revisión previa a la muestra:** 10/12/2026 (real, en la clase)
- **Mostrado en clase el:** 10/12/2026 · **Respuesta del profesor:** aprobó, sin pedidos nuevos. Unido a `main` el 14/12/2026.

## H18 — Links a la versión original y a la mejorada, funcionando

- **Tipo:** Pedido del profesor · **Estado:** Verificado
- **Rama y commit:** `avances-dia-1` · "H18: registro del pedido de publicar la versión original y la mejorada"; `avances-dia-2-3` · "H18: permitir la API de la versión mejorada en las cabeceras de seguridad"

### ANTES
- **Fecha de detección:** 01/12/2026 · **Detectado en:** clase (pedido del profesor)
- **Mejorar en:** el documento "RodaBarrio - Proyecto de mejora (Guía de Proyectos de PP)" y la publicación de la aplicación.
- **Componente afectado:** Despliegue (Netlify, Render y Neon) y documentación
- **Área:** documentación
- **Porque (descripción):** el documento no tiene links para ver la aplicación, y solo existe una publicación (https://rodabarrio.netlify.app). Hoy es la versión original, pero al unir las mejoras a `main` pasa a ser la mejorada, así que no hay forma de ver las dos al mismo tiempo.
- **Impacto:** el profesor no puede ver en la página el error que había y comparar que ya no ocurre en la versión mejorada.
- **Severidad:** — (no es un defecto) · **Prioridad:** Parte 11, primera en la cola
- **Pasos para reproducir:** no corresponde.
- **Resultado esperado:** dos links en el documento: la versión original (con los errores) y la mejorada (sin los errores), las dos funcionando al mismo tiempo, cada una con su propia base de datos de demostración.
- **Resultado obtenido:** un solo link, que cambia de versión con cada merge.
- **Evidencia:** las versiones "Avances día 1" a "Avances día 5-6" del documento, sin links a la aplicación.

### DESPUÉS
- **Fecha de corrección:** 09/12/2026 (real: publicación terminada y comprobada)
- **Cambio aplicado:**
  - Ramas nuevas: `version-original` (fija en el commit "Plan de testing: plan de trabajo, hallazgos y comandos", antes de cualquier mejora) y `version-mejorada` (se mueve a la parte que se muestra en cada clase; hoy tiene las partes 1 y 2).
  - `frontend/public/_headers` (desde `avances-dia-2-3`): la política de seguridad permite también la API de la versión mejorada (`https://rodabarrio-api-mejorada.onrender.com`); `frontend/src/cabeceras.test.ts` actualizado.
  - Links agregados en la Introducción y en el Paso 7 del documento "Avances día 5-6" (y en las versiones siguientes).
  - Publicaciones nuevas, creadas por Juan desde sus cuentas con la guía `Mejoras/Guia - Publicar version original y mejorada.pdf`, cada una con su propia base de demostración en Neon:
    - Versión original: https://rodabarrio-original.netlify.app (API https://rodabarrio-api-original.onrender.com).
    - Versión mejorada: https://rodabarrio-mejorada.netlify.app (API https://rodabarrio-api-mejorada.onrender.com).
- **Test que lo cubre:** `frontend/src/cabeceras.test.ts` (la política permite solo la API publicada y la de la versión mejorada), más la comprobación de los cuatro links publicados (abajo).
- **Resultado obtenido después de corregir:** las dos versiones funcionan al mismo tiempo. Comprobado el 09/12/2026 con pedidos de solo lectura:
  - `/api/salud` de las dos APIs responde `200` con `{"ok":true}`, y las dos páginas responden `200`.
  - Cada página usa su propia API: el código publicado de la original apunta a `rodabarrio-api-original` y el de la mejorada, a `rodabarrio-api-mejorada`.
  - Cada API solo da permiso (CORS) a su propia página: a un pedido desde otro sitio no le responde `Access-Control-Allow-Origin`.
  - La versión mejorada tiene las correcciones de las partes 1 y 2 (por ejemplo, el texto "de 8 a 72 caracteres" de H03 y el botón "Sí, registrar pago" de H04) y la original no tiene ninguna.
  - Prueba de H01 hecha por Juan en las dos páginas: en la original, las 6 contraseñas equivocadas siguen respondiendo "Email o contraseña incorrectos."; en la mejorada, el sexto intento queda bloqueado con "Demasiados intentos fallidos…".
- **Evidencia:** las respuestas anteriores de las dos APIs y las dos páginas, y la captura de H12 tomada en la versión original (`docs/pruebas/evidencias/H12-antes-cancelar-sin-confirmacion.png`).

### SEGUIMIENTO
- **Revisión previa a la muestra:** 10/12/2026 (real, en la clase)
- **Mostrado en clase el:** 10/12/2026 · **Respuesta del profesor:** aprobó, sin pedidos nuevos. Unido a `main` el 14/12/2026.

## H19 — En Render no se aplica el límite de cuentas nuevas (RN36)

- **Tipo:** Defecto · **Estado:** Corregido
- **Rama y commit:** `mejora/H19-limite-cuentas-render` · "H19: en Render hay tres intermediarios; trust proxy = 3 en producción para que RN36 cuente por conexión"

### ANTES
- **Fecha de detección:** 14/12/2026 · **Detectado en:** al comprobar H06 en la versión mejorada publicada. Se anotó como hallazgo nuevo sin corregirlo.
- **Mejorar en:** la forma en que la API toma la dirección de la conexión cuando está publicada en Render.
- **Componente afectado:** Despliegue (Render) y backend
- **Área:** ingreso
- **Porque (descripción del defecto):** el límite de RN36 funciona en los tests y en la API local, pero en Render 22 intentos seguidos desde la misma PC no llegaron al `429`. Causa probable, **sin confirmar**: delante de Render hay otro intermediario, Cloudflare (las respuestas llegan con `Server: cloudflare` y `CF-RAY`). Cada intermediario agrega una dirección al final de `X-Forwarded-For` sin borrar las anteriores: Cloudflare agrega la de quien pide y el proxy de Render agrega la del servidor de Cloudflare que le pasó el pedido. Con `trust proxy` = 1, Express toma la última, que sería la de Cloudflare y cambia de un pedido a otro, así que cada intento se cuenta como de una conexión distinta. Los tests de H06 no lo detectaron porque simulan un solo intermediario.
- **Cómo confirmarlo:** cargar `TRUST_PROXY` = 2 en el servicio de la API mejorada en Render (sin cambiar código) y repetir la prueba: si la causa es esta, el intento 21 tiene que dar `429`, y un `X-Forwarded-For` falso distinto en cada intento (`-EncabezadoCambiante`) no tiene que poder saltear el límite.
- **Intento de confirmación (14/12/2026):** Juan cargó `TRUST_PROXY` = 2 en la API mejorada de Render y avisó cerca de las 18:00. Claude repitió la prueba a las 18:01 y 18:02, y otra vez a las 18:10 y 18:11, con la dirección falsa cambiante y sin ella. En las cuatro, 22 × `409` y ningún `429` (`docs/pruebas/h06-mejorada-encabezado-cambiante-2026-12-14-1801.txt`, `h06-mejorada-2026-12-14-1802.txt`, `h06-mejorada-encabezado-cambiante-2026-12-14-1810.txt`, `h06-mejorada-2026-12-14-1811.txt`). **No se confirmó la causa:** o el cambio todavía no estaba publicado (no se comprobó en el panel de Render), o hay más de dos intermediarios. Para dejar de adivinar hace falta ver qué `X-Forwarded-For` le llega realmente a la API, con una ruta de diagnóstico temporal.
- **Diagnóstico (14/12/2026, cerca de las 18:40):** Claude preparó la rama `diagnostico-h19` (lo publicado en la mejorada más una ruta temporal `GET /api/diagnostico/conexion` que muestra `req.ip` y los encabezados de los intermediarios). Juan la subió y la publicó un rato en la API mejorada de Render. El diagnóstico mostró que `TRUST_PROXY` = 2 sí estaba publicado y que hay **tres** intermediarios: Cloudflare (`104.22.72.x`, cambia en cada pedido), un balanceador de Render (`10.x.x.x`, también cambia) y un proxy dentro del mismo servidor (`::1`). `X-Forwarded-For` llega como "dirección real, Cloudflare, balanceador", con lo que haya inventado el cliente a la izquierda. Con 1 la API tomaba la del balanceador y con 2 la de Cloudflare; con 3, la real. Salida: `docs/pruebas/h19-diagnostico-2026-12-14-1840.txt` (la dirección pública de la PC está tapada).
- **Causa confirmada:** el número de intermediarios. La suposición de H06 ("en Render hay un proxy") estaba mal.
- **Impacto:** en la versión publicada se pueden crear cuentas sin límite, como antes de H06.
- **Severidad:** Media · **Prioridad:** a decidir con el profesor
- **Pasos para reproducir:**
  1. Correr `docs/pruebas/h06-limite-cuentas.ps1 -Version mejorada` (22 intentos de crear la misma cuenta).
- **Resultado esperado:** a partir del intento 21, `429 DEMASIADOS_REGISTROS`.
- **Resultado obtenido:** 1 × `201` y 21 × `409`, ningún `429`.
- **Evidencia:** `docs/pruebas/h06-mejorada-2026-12-14-1751.txt` (14/12/2026, 17:51).

### DESPUÉS
- **Fecha de corrección:** 14/12/2026 (real, del commit)
- **Cambio aplicado:** en producción, si no se carga `TRUST_PROXY`, la API confía en 3 intermediarios en vez de 1 (`backend/src/config.ts`). Se actualizaron los comentarios y la documentación del valor: `backend/src/app.ts`, `backend/.env.example`, `README.md`, `docs/plan.md` y `docs/mejoras.md`. No cambia ninguna regla: RN36 sigue igual. Se hizo en una rama aparte (`mejora/H19-limite-cuentas-render`) y el 14/12/2026 se unió a `main` y a `version-mejorada` por decisión de Juan (ver «Cambios de cronograma»).
- **Test que lo cubre:** `backend/tests/h19-render.test.ts` (3 tests): simulan los tres intermediarios de Render, con las direcciones de Cloudflare y del balanceador cambiando en cada pedido.
- **Resultado obtenido después de corregir:** antes de la corrección fallaron los 3 (`expected 1 to be 3` y dos veces `expected 409 to be 429`); después pasaron, y el backend completo pasó 109 de 109. Comprobado también en la API mejorada de Render cargando `TRUST_PROXY` = 3 (sin cambiar código), el 14/12/2026: la ruta de diagnóstico mostró la dirección real en cada pedido, también con una dirección falsa agregada; con una dirección falsa distinta en cada intento dio 20 × `409` y en el intento 21 `429 DEMASIADOS_REGISTROS` (18:41), y la prueba normal, después, 3 × `429` (18:42).
- **Evidencia:** `docs/pruebas/h19-tests.txt`, `docs/pruebas/h06-mejorada-encabezado-cambiante-2026-12-14-1842.txt` y `docs/pruebas/h06-mejorada-2026-12-14-1842.txt`.

### SEGUIMIENTO
- **Revisión previa a la muestra:** —
- **Mostrado en clase el:** sin muestra en clase: se detectó y se corrigió después de la última clase (14/12/2026) · **Respuesta del profesor:** — · Unido a `main` el 14/12/2026 sin aprobación del profesor, por decisión de Juan (ver «Cambios de cronograma»).

---

## Probado sin fallas

Estas pruebas se hicieron en la auditoría del 30/11/2026 y la aplicación respondió bien; quedan anotadas porque también son resultados.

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

# Plan de trabajo — Testing y mejoras del Proyecto Final

## La idea en una frase

Romper el proyecto a propósito, anotar cada falla como un **hallazgo** numerado (H01, H02…) y corregirlas **de a una o dos por parte**, mostrando cada parte al profesor en clase. El profesor decide en cada clase si pide otra mejora o da el trabajo por terminado.

Por eso el orden importa: **primero lo más grave**. Si el profesor corta en cualquier momento, lo que quedó corregido es lo más importante.

Como el profesor pide "mejoras, mejoras, mejoras" hasta que él diga basta, el plan tiene dos colas:

1. **Fallas** (F): lo que se rompe o funciona mal. Van primero.
2. **Mejoras nuevas** (M): funciones o detalles que el proyecto no tiene y lo harían mejor. Se usan cuando se acaban las fallas, o antes si el profesor lo pide.

Cada parte se hace de verdad en los días entre una clase y la siguiente, así que el avance que se muestra en cada clase es real.

## Cómo se trabaja cada parte

Cada parte sigue siempre el mismo ciclo, que es lo que se muestra en clase:

1. **Detectar.** Encontrar la falla y saber reproducirla: qué se hizo, qué pasó y qué debería haber pasado.
2. **Anotar.** Registrarla en `docs/testing/hallazgos.md` con el formato "Mejorar en: … / Porque: … / Cómo reproducirlo: …".
3. **Pensar la corrección.** Elegir la solución y dónde va en el código (backend, frontend o base de datos).
4. **Corregir.** Primero se escribe un test que demuestra la falla (falla en rojo), después se corrige el código y el test pasa (verde).
5. **Mostrar.** Antes y después: la falla reproducida en la versión vieja, la corrección y el test que la prueba.

Reglas de cada parte:

- **Una o dos mejoras por parte**, nunca más. Si aparece otra falla mientras se corrige, se anota y queda para otra parte.
- Cada parte en su **rama de Git** (`mejora/H03-validacion-login`) y en **su propio commit** con el número de hallazgo.
- Todos los tests tienen que seguir pasando al terminar.
- Los resultados que se muestran son reales: lo que se reprodujo y lo que se ejecutó.

## Qué se va a intentar romper

La auditoría inicial (Parte 0) recorre estas diez áreas. Son las que más fallas suelen esconder en un proyecto como este (React + Node + PostgreSQL, publicado en Netlify, Render y Neon).

| # | Área | Qué se prueba (ejemplos) |
|---|---|---|
| 1 | Permisos | Usar la API sin token, con token vencido o adulterado; un usuario común llamando a rutas de administrador; cambiar el número de un recurso en la URL para ver o modificar datos de otro usuario. |
| 2 | Validación de datos | Campos vacíos o con solo espacios; textos de 10 000 caracteres; emojis; números negativos o con decimales; fechas imposibles; tipos equivocados (texto donde va número); JSON roto. |
| 3 | Inyección | Escribir `<script>alert(1)</script>` o `<img src=x onerror=alert(1)>` en cualquier campo de texto y ver si se ejecuta al mostrarse; comillas y `' OR 1=1 --` en buscadores y formularios. |
| 4 | Ingreso y contraseñas | Cientos de intentos de contraseña seguidos (fuerza bruta); contraseñas débiles; mensajes que revelan si un email existe; qué pasa al cerrar sesión. |
| 5 | Reglas de negocio | Cada límite exacto (el último lugar, el último cupo, el último minuto de un plazo); fechas a medianoche y fines de semana; hacer las cosas en el orden equivocado. |
| 6 | Concurrencia | Doble clic en "confirmar"; la misma acción en dos pestañas a la vez; dos usuarios pidiendo lo último disponible en el mismo instante. |
| 7 | Errores y resiliencia | Backend apagado o "dormido" (Render); base de datos caída; internet lento; respuestas 500. ¿La pantalla explica qué pasó o se queda en blanco? |
| 8 | Experiencia de uso | Botones sin estado de carga; formularios que se borran al fallar; acciones destructivas sin confirmación; recargar la página o usar "atrás"; sesión vencida en medio de una acción. |
| 9 | Celular y accesibilidad | Pantallas de 360 px; uso solo con teclado; contraste; campos sin etiqueta; imágenes sin texto alternativo. |
| 10 | Seguridad del repositorio y dependencias | Secretos en el código o en el historial de Git; `npm audit`; CORS demasiado abierto; cabeceras de seguridad; muchos datos sin paginar. |

Gravedad de cada hallazgo:

| Gravedad | Significa | Ejemplo |
|---|---|---|
| Crítica | Permite ver o romper datos ajenos, o saltear las reglas | Un usuario común puede usar funciones de administrador |
| Alta | Rompe una regla del negocio o deja datos inconsistentes | Doble clic crea dos reservas |
| Media | Error mal manejado o mala experiencia | Pantalla en blanco si el servidor no responde |
| Baja | Detalle de presentación | Botón que no se ve bien en celular |

## Partes de trabajo

El orden es el recomendado: de lo más grave a lo menos grave. **El contenido real de cada parte sale de la auditoría**: si en un área no se encuentra nada, se pasa a la siguiente y se anota que se probó y resistió (eso también se muestra).

| Parte | Contenido | Tamaño |
|---|---|---|
| 0 | Preparación y **auditoría completa**: lista de hallazgos con gravedad, sin corregir nada todavía | Grande |
| 1 | Permisos y acceso a datos de otros usuarios | Mediana |
| 2 | Validación de datos en el backend (límites, tipos, campos vacíos) | Mediana |
| 3 | Inyección de HTML/JavaScript y cabeceras de seguridad | Chica |
| 4 | Fuerza bruta en el ingreso y contraseñas | Chica |
| 5 | Concurrencia: doble clic, dos pestañas, dos usuarios a la vez | Mediana |
| 6 | Casos borde de las reglas de negocio y fechas | Mediana |
| 7 | Errores y resiliencia: servidor dormido, caído o lento | Mediana |
| 8 | Experiencia de uso en formularios y acciones | Mediana |
| 9 | Celular y accesibilidad | Chica |
| 10 | Rendimiento con muchos datos y dependencias vulnerables | Chica |
| 11 | Pedidos del profesor que no estaban en la lista | Según el pedido |
| 12 en adelante | **Mejoras nuevas**, de a una por parte (ver la lista de abajo) | Chica o mediana |
| Final | Informe de testing: hallazgos, correcciones y tests, en `docs/informe.md` | Chica |

Tamaño aproximado: **chica** de 1 a 2 horas, **mediana** de 2 a 3 horas, **grande** de 3 a 4 horas, contando detectar, anotar, pensar, corregir y probar.

## Mejoras nuevas (cuando se acaben las fallas)

La auditoría también arma una lista de mejoras posibles, ordenada por utilidad para el usuario y por esfuerzo. Ideas típicas para un proyecto de este tipo (se eligen las que tengan sentido para el proyecto):

| Mejora | Qué agrega | Tamaño |
|---|---|---|
| Confirmaciones antes de acciones importantes | Evita cancelar o borrar algo por error | Chica |
| Mensajes y estados de carga en toda la app | El usuario siempre sabe qué está pasando | Chica |
| Filtros y orden en los listados | Encontrar más rápido lo que se busca | Chica |
| Paginación | La app sigue rápida con muchos datos | Mediana |
| Historial del usuario | Ver lo que hizo antes, no solo lo actual | Mediana |
| Cambio y recuperación de contraseña | Hoy no existe | Mediana |
| Panel de estadísticas para el administrador | Números y totales del sistema | Mediana |
| Exportar listados a CSV o PDF | Para imprimir o compartir | Mediana |
| Notificaciones dentro de la app | Avisos cuando algo cambia (sin email) | Mediana |
| Modo oscuro | Preferencia visual | Chica |
| Pruebas automáticas de punta a punta en el navegador | Más seguridad al cambiar el código | Mediana |
| Integración continua en GitHub (los tests corren solos en cada push) | Detecta errores antes de publicar | Chica |

Cada mejora nueva sigue el mismo ciclo: anotarla, pensarla, primero el test y después el código. Si cambia una regla del negocio, también se actualiza `docs/spec.md`.

## Horarios

### Tiempo disponible en una semana típica

Supuestos: no se trabaja en el proyecto después de las 23:00, hay 2 o 3 horas de ocio por día, y las mañanas de lunes a viernes se va al colegio. Conviene pedir libre en el trabajo el **miércoles**, que es el hueco más largo entre dos clases.

| Día | Clase con el profesor | Ventana para el proyecto | Horas útiles |
|---|---|---|---|
| Lunes | 15:45–18:00 (muestra) | 18:00–20:00 | ~1,5 |
| Martes | 13:30–15:45 (muestra) | 15:45–20:00 | ~2,5 |
| Miércoles (libre del trabajo) | — | tarde + 20:00–23:00 | ~4 |
| Jueves | 15:45–18:00 (muestra) | 18:00–20:00 | ~1,5 |
| Viernes | — | tarde hasta las 20:00 | ~2 |
| Sábado | — | 16:00–23:00 | ~4 |
| Domingo | — | 16:00–23:00 | ~4 |

Total: unas **19 horas por semana** fuera de clase, más las clases, donde también se puede avanzar después de mostrar.

### Qué entra entre una clase y la siguiente

| Entre… | Horas disponibles | Qué conviene preparar |
|---|---|---|
| Lunes → martes | ~1,5 h + lo que sobre de la clase | **Una mejora chica** |
| Martes → jueves | ~6,5 h (martes a la tarde + miércoles libre) | **Una mediana o dos chicas** |
| Jueves → lunes | ~11 h (jueves, viernes y fin de semana) | **Una o dos medianas**, o la parte grande |

Si el profesor pide otra mejora en clase, ese pedido entra primero en la cola (Parte 11) y las demás se corren.

### Calendario

Cronograma informado por el profesor el 01/12/2026 (registrado en "Cambios de cronograma" de `docs/testing/hallazgos.md`): por los feriados y una Jornada EMI (sin clases), solo quedan estas fechas. El jueves 17/12 es la última: ese día tiene que estar todo entregado y terminado.

| Fecha | Qué se corrige | Qué se muestra | Qué se entrega |
|---|---|---|---|
| Lun 30/11 | Auditoría (Parte 0) y corrección de los defectos encontrados | — | — |
| Mar 1/12 | — | No se pudo mostrar la parte 1; el profesor hizo los pedidos H16 a H18 | — |
| Jue 10/12 | H18 (publicar las dos versiones), antes de la clase | Partes 1 y 2 (H01 a H04) y los pedidos H16 a H18 | Proyecto de mejora con el cronograma nuevo |
| Lun 14/12 | Reserva para 1 o 2 pedidos nuevos del 10/12 | Partes 3 y 4 (H05 a H10) | Lo aprobado el 10/12, unido a `main` |
| Mar 15/12 | Reserva para 1 o 2 pedidos nuevos del 14/12 | Parte 5 (H11 a H15) | Lo aprobado el 14/12, unido a `main` |
| Jue 17/12 | Nada nuevo, salvo que no quede otra | Resumen del avance | Entrega final: todo en `main` y publicado, informe y documentos finales |

Si el profesor da el trabajo por terminado antes, se actualiza el informe con lo hecho hasta ese momento. Un pedido nuevo que no entre antes del 17/12 se registra como "no corregido por alcance", con su ANTES completo.

## Qué llevar a cada clase

- La entrada del hallazgo en `docs/testing/hallazgos.md`: "Mejorar en… / Porque… / Cómo reproducirlo…".
- La **demostración**: reproducir la falla en la versión publicada antes del cambio, y mostrar que ya no pasa después.
- El **test nuevo** que prueba la corrección, pasando junto con todos los demás (`npm test`).
- El **commit** de la mejora en GitHub, con el número de hallazgo en el mensaje. Claude Code lo hace y lo sube desde la terminal, con la cuenta de GitHub del alumno.

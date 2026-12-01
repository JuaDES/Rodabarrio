# RodaBarrio — Especificación (spec)

> **Fuente de verdad del proyecto.** Si algo no está en este documento, no se implementa: se pregunta al analista. Usa los términos de `glosario.md`. Las reglas salen de `idea.md` y `decisiones.md` (entre paréntesis, la decisión de origen).

## 1. Objetivo

La Asociación Vecinal Los Aromos presta bicicletas y monopatines desde cuatro estaciones del barrio y hoy lo coordina por WhatsApp: se pisan las reservas, se devuelven vehículos en estaciones llenas y el cobro se hace a ojo. RodaBarrio es una aplicación web donde los vecinos ven la disponibilidad, reservan, retiran, devuelven y conocen su deuda, y donde el operador administra estaciones, vehículos, mantenimiento, tarifas y pagos.

## 2. Usuarios y roles

| Rol | Qué puede hacer |
|---|---|
| **Visitante** (sin sesión) | Ver estaciones, disponibilidad y tarifas. Registrarse. Entrar. |
| **Vecino** | Todo lo del visitante, más reservar, cancelar su reserva, retirar, devolver, ver su actividad, su deuda y su historial. |
| **Operador** | Ver todo el estado del sistema, dar de alta estaciones y vehículos, cambiar capacidades y tarifas, mandar vehículos a mantenimiento y reactivarlos, ver deudores y registrar pagos. No reserva ni retira. |

## 3. Alcance

**Incluye:** registro y entrada con email y contraseña; disponibilidad por estación; reservas con vencimiento; retiro y devolución; cálculo de costo y deuda; registro de pagos; administración de estaciones, vehículos, mantenimiento y tarifas.

**No incluye:** pago online, notificaciones (email, WhatsApp), mapas o GPS, vehículos eléctricos, abonos, recuperación de contraseña.

## 4. Reglas de negocio

### Usuarios y acceso

- **RN01** — Para registrarse se pide nombre (1 a 60 caracteres), email válido y único, contraseña de al menos 8 caracteres y de **hasta 72 bytes** (72 letras comunes; las letras con tilde, la ñ y los emojis ocupan 2 o más) y fecha de nacimiento. Una contraseña de más de 72 bytes nunca deja entrar. *(El límite en bytes se agregó en las mejoras: hallazgo H03, `docs/mejoras.md`.)* La persona tiene que tener **14 años cumplidos** a la fecha de hoy (hora de Argentina) y **no más de 120 años** (una fecha más vieja es un error de tipeo). (D11) *(La edad máxima se agregó en las mejoras: hallazgo H11, `docs/mejoras.md`.)*
- **RN02** — Para **reservar o retirar un monopatín** el vecino tiene que tener **16 años cumplidos**. (D11)
- **RN03** — No hay registro de operadores desde la web. Si al iniciar el sistema no existe ningún operador, se crea uno con el email y la contraseña configurados por quien lo instala. (D17)
- **RN04** — Ver estaciones, disponibilidad y tarifas no requiere sesión. Todo lo demás requiere sesión. Las acciones de operador solo las puede hacer un operador, y reservar, retirar y devolver solo un vecino.
- **RN05** — Las contraseñas se guardan con hash; nunca se guardan ni se devuelven en texto.
- **RN35** — Si se ingresa **5 veces** una contraseña equivocada para un mismo email dentro de **15 minutos**, ese email queda **bloqueado 15 minutos**: no se puede entrar aunque después se escriba la contraseña correcta. Un ingreso correcto reinicia la cuenta de intentos. Vale también para emails sin cuenta, para no revelar cuáles existen. *(Regla agregada en las mejoras: hallazgo H01, `docs/mejoras.md`.)*
- **RN36** — Desde una misma conexión (dirección de red) se pueden hacer como máximo **20 intentos de crear cuenta por hora**. Cuentan los que crean la cuenta y los que chocan con un email ya registrado; los datos inválidos no cuentan. Al llegar a 20, esa conexión espera **60 minutos**. Otras conexiones no se ven afectadas. *(Regla agregada en las mejoras: hallazgo H06, `docs/mejoras.md`.)*
- **RN37** — **Salir** cierra la sesión también en el servidor: desde ese momento, ninguna sesión abierta con esa cuenta sirve, **en ningún dispositivo**, hasta que se vuelva a entrar. *(Regla agregada en las mejoras: hallazgo H08, `docs/mejoras.md`.)*

### Horario y tiempo

- **RN06** — Todas las reglas de horario y de días usan la **hora de Argentina** (America/Argentina/Buenos_Aires). (D16)
- **RN07** — Se puede **reservar** entre las **7:00 y las 21:20** inclusive. (D10)
- **RN08** — Se puede **retirar** entre las **7:00 y las 21:30** inclusive. (D10)
- **RN09** — Se puede **devolver** a cualquier hora. (D10)

### Estaciones, vehículos y anclajes

- **RN10** — Un vehículo está en una estación si está disponible, reservado o en mantenimiento, y en ninguna estación si está en uso. Cada uno de esos vehículos ocupa un anclaje. (D22)
- **RN11** — Anclajes libres de una estación = capacidad − anclajes ocupados. (D22)
- **RN12** — La capacidad de una estación es un entero de **1 a 50**. Al cambiarla, no puede quedar menor que los anclajes ocupados en ese momento. (D15)
- **RN13** — Una estación nueva tiene nombre único (1 a 60 caracteres), dirección (1 a 120 caracteres) y capacidad según RN12.
- **RN14** — Un vehículo nuevo tiene tipo (bicicleta o monopatín) y un código único con formato `B-` seguido de 3 dígitos para bicicletas y `M-` seguido de 3 dígitos para monopatines. Se da de alta **disponible** en una estación con al menos un anclaje libre. (D21)

### Reservas

- **RN15** — Solo se puede reservar un vehículo **disponible**. La reserva dura **10 minutos** desde que se crea. (D02)
- **RN16** — Un vehículo tiene como máximo **una reserva activa**. Si dos vecinos reservan el mismo vehículo al mismo tiempo, solo uno lo consigue y el otro recibe un aviso de que ya no está disponible. (D01)
- **RN17** — Un vecino puede tener **una reserva activa o un viaje en curso**, nunca las dos cosas ni dos de cada una. (D08)
- **RN18** — Una reserva activa cuya hora de vencimiento ya pasó se considera **vencida** y su vehículo vuelve a estar disponible en la misma estación. (D02)
- **RN19** — Si un vecino tiene **3 reservas vencidas** con vencimiento dentro de los **últimos 7 días**, no puede reservar durante **24 horas** contadas desde el vencimiento más reciente. Sí puede retirar sin reserva. (D09)
- **RN20** — El vecino puede **cancelar** su reserva activa, sin costo. El vehículo vuelve a estar disponible y la reserva no cuenta como vencida. (D18)
- **RN21** — Cuando el vecino retira el vehículo reservado, la reserva pasa a **usada** y no cuenta como vencida. (D20)

### Viajes

- **RN22** — Se puede retirar un vehículo **disponible**, o uno **reservado** por el mismo vecino con su reserva activa. Al retirar empieza un **viaje en curso**, el vehículo pasa a **en uso** y deja de ocupar anclaje. (D08, D20)
- **RN23** — Un vecino con **deuda de $3000 o más** no puede reservar ni retirar. Sí puede devolver. (D06)
- **RN24** — Solo se puede devolver en una estación con **al menos un anclaje libre**. Si la estación elegida está llena, no se devuelve y se informan las estaciones que tienen lugar. (D04)
- **RN25** — Al devolver, el vehículo queda en la estación elegida, **disponible**, salvo que el vecino informe una **falla**: entonces queda **en mantenimiento**. (D12)

### Precios, deuda y pagos

- **RN26** — Los montos son **pesos enteros**. La tarifa de cada tipo de vehículo es un entero de **1 a 100 000** por fracción. Tarifas iniciales: bicicleta **$300**, monopatín **$500**. (D03, D23)
- **RN27** — Un viaje se cobra por **fracciones de 15 minutos**; una fracción empezada se cobra completa: fracciones = ⌈duración en segundos ÷ 900⌉, con un mínimo de 1. (D03)
- **RN28** — Las primeras **8 fracciones** (120 minutos) se cobran a tarifa; cada fracción a partir de la novena se cobra **al doble** (recargo por demora). (D05)
- **RN29** — Un viaje de **menos de 2 minutos** que termina en **la misma estación** donde empezó no se cobra (costo 0). (D12)
- **RN30** — El viaje se cobra con la tarifa vigente **cuando empezó**. Un cambio de tarifa solo afecta a los viajes que empiezan después. (D14)
- **RN31** — **Deuda** = suma de los costos de los viajes terminados − suma de los pagos. El costo se suma al devolver. (D06)
- **RN32** — Solo un operador registra **pagos**: un entero mayor a 0 y no mayor a la deuda del vecino en ese momento. (D07, D19)

### Mantenimiento

- **RN33** — El operador puede mandar a **mantenimiento** un vehículo disponible o reservado. Si estaba reservado, la reserva se **cancela** y no cuenta como vencida para el vecino. Un vehículo **en uso** no se puede mandar a mantenimiento. (D13)
- **RN34** — El operador puede **reactivar** un vehículo en mantenimiento: vuelve a estar disponible en la misma estación. (D13)

## 5. Historias de usuario

### HU01 — Registrarme como vecino

*Como visitante, quiero registrarme para poder reservar y retirar vehículos.*

- Dado que tengo 15 años, cuando completo nombre, email, contraseña de 8 caracteres y fecha de nacimiento, entonces se crea mi cuenta como vecino. (RN01)
- Dado que tengo 13 años, cuando intento registrarme, entonces el sistema lo rechaza indicando que la edad mínima es 14. (RN01)
- Dado que ya existe una cuenta con mi email, cuando intento registrarme con el mismo email, entonces el sistema lo rechaza. (RN01)
- Dado que intento registrarme con una contraseña de 7 caracteres, entonces el sistema la rechaza. (RN01)
- Dado que pongo como fecha de nacimiento el 01/01/1800, entonces el sistema la rechaza con un mensaje en ese campo. (RN01)
- Dado que intento registrarme con una contraseña de 40 caracteres que ocupa más de 72 bytes (por ejemplo, con muchas ñ), entonces el sistema la rechaza explicando que es demasiado larga. (RN01)
- Dado que desde mi conexión ya se intentó crear 20 cuentas en la última hora, cuando intento crear otra, entonces el sistema me pide que pruebe de nuevo en 60 minutos. (RN36)

### HU02 — Entrar al sistema

*Como vecino u operador, quiero entrar con mi email y contraseña para usar el sistema según mi rol.*

- Dado que tengo cuenta, cuando entro con el email y la contraseña correctos, entonces recibo una sesión con mi rol. (RN04)
- Dado que escribo mal la contraseña, cuando intento entrar, entonces no entro y el mensaje no dice cuál de los dos datos estaba mal. (RN05)
- Dado que alguien escribió 5 contraseñas equivocadas para mi email en los últimos 15 minutos, cuando intento entrar, entonces el sistema me avisa que espere 15 minutos, aunque la contraseña sea la correcta. (RN35)
- Dado que mi contraseña tiene 72 bytes, cuando alguien intenta entrar con una más larga que empieza igual, entonces no entra. (RN01)
- Dado que toqué "Salir", cuando alguien usa la sesión que yo tenía abierta (en este u otro dispositivo), entonces el sistema la rechaza. (RN37)
- Dado que mi sesión venció o se cerró, cuando uso una pantalla que la necesita, entonces la aplicación me lleva a "Entrar" con el aviso "Tu sesión venció o se cerró" y, cuando entro, me devuelve a la pantalla donde estaba. (RN04) *(Criterio agregado en las mejoras: hallazgo H09.)*

### HU03 — Ver la disponibilidad de las estaciones

*Como visitante o vecino, quiero ver cuántas bicicletas y monopatines hay disponibles en cada estación y cuántos anclajes libres tiene, para saber adónde ir.*

- Dado que la Plaza Central (capacidad 10) tiene 3 bicicletas disponibles, 1 monopatín reservado y 1 bicicleta en mantenimiento, cuando consulto las estaciones, entonces veo 3 bicicletas y 0 monopatines disponibles, y 5 anclajes libres. (RN10, RN11)
- Dado que una reserva de esa estación venció, cuando consulto, entonces el vehículo aparece disponible. (RN18)

### HU04 — Reservar un vehículo

*Como vecino, quiero reservar un vehículo disponible para que me lo guarden mientras voy a la estación.*

- Dado que el vehículo B-001 está disponible y son las 10:00, cuando lo reservo, entonces queda reservado para mí hasta las 10:10. (RN15)
- Dado que son las 21:21, cuando intento reservar, entonces el sistema lo rechaza por estar fuera del horario de reserva. (RN07)
- Dado que otro vecino y yo reservamos B-001 al mismo tiempo, entonces solo uno de los dos obtiene la reserva y el otro recibe el aviso de que ya no está disponible. (RN16)
- Dado que ya tengo una reserva activa o un viaje en curso, cuando intento reservar otro vehículo, entonces el sistema lo rechaza. (RN17)
- Dado que dejé vencer 3 reservas en los últimos 7 días, la última hace 5 horas, cuando intento reservar, entonces el sistema lo rechaza e indica desde cuándo puedo volver a reservar. (RN19)
- Dado que tengo 15 años, cuando intento reservar un monopatín, entonces el sistema lo rechaza. (RN02)
- Dado que debo $3000, cuando intento reservar, entonces el sistema lo rechaza. (RN23)

### HU05 — Cancelar mi reserva

*Como vecino, quiero cancelar mi reserva si ya no la necesito.*

- Dado que tengo una reserva activa, cuando la cancelo, entonces el vehículo vuelve a estar disponible y la cancelación no cuenta como vencida. (RN20)
- Dado que mi reserva ya venció, cuando intento cancelarla, entonces el sistema me informa que ya no está activa. (RN18, RN20)
- Dado que toco "Cancelar reserva", entonces la aplicación me pregunta antes, avisando que el vehículo queda libre para otra persona; si elijo mantenerla, no se cancela. (RN20) *(Criterio agregado en las mejoras: hallazgo H12.)*

### HU06 — Retirar un vehículo

*Como vecino, quiero retirar un vehículo para empezar mi viaje.*

- Dado que reservé M-002 y tengo 17 años, cuando lo retiro antes de que venza la reserva, entonces empieza mi viaje, el vehículo queda en uso y la reserva queda usada. (RN21, RN22)
- Dado que B-003 está disponible y no tengo reserva, cuando lo retiro a las 15:00, entonces empieza mi viaje. (RN22)
- Dado que B-004 está reservado por otro vecino, cuando intento retirarlo, entonces el sistema lo rechaza. (RN22)
- Dado que son las 21:31, cuando intento retirar, entonces el sistema lo rechaza por estar fuera del horario de retiro. (RN08)
- Dado que debo $3500, cuando intento retirar, entonces el sistema lo rechaza. (RN23)

### HU07 — Devolver el vehículo

*Como vecino, quiero devolver el vehículo en una estación con lugar y saber cuánto me costó el viaje.*

- Dado que retiré una bicicleta a las 10:00 con tarifa $300, cuando la devuelvo a las 10:16 en el Club Social, entonces el viaje cuesta $600 (2 fracciones) y se suma a mi deuda. (RN27, RN31)
- Dado que retiré un monopatín a las 10:00 con tarifa $500, cuando lo devuelvo a las 12:10, entonces el viaje cuesta 8 × $500 + 1 × $1000 = $5000. (RN28)
- Dado que retiré a las 10:00 y devuelvo a las 10:01 en la misma estación, entonces el viaje cuesta $0. (RN29)
- Dado que la estación de destino está llena, cuando intento devolver, entonces no se devuelve y veo las estaciones con anclajes libres. (RN24)
- Dado que informo una falla al devolver, entonces el vehículo queda en mantenimiento en esa estación. (RN25)
- Dado que retiré con tarifa $300 y el operador la cambió a $400 durante mi viaje, cuando devuelvo, entonces se me cobra a $300 la fracción. (RN30)
- Dado que son las 23:00, cuando devuelvo, entonces el sistema acepta la devolución. (RN09)

### HU08 — Ver mi actividad y mi deuda

*Como vecino, quiero ver mi reserva o mi viaje actual, mi deuda y mi historial.*

- Dado que tengo una reserva activa, cuando entro a "Mi actividad", entonces veo el vehículo, la estación y la hora de vencimiento. (RN15)
- Dado que tengo un viaje en curso, entonces veo desde cuándo, el costo hasta el momento según las reglas de precio y si ya pasé los 120 minutos. (RN27, RN28)
- Dado que hice viajes y pagos, entonces veo mi deuda y la lista de viajes y pagos. (RN31)
- Dado que tengo más de 100 viajes o más de 100 pagos, entonces veo los últimos 100 y un aviso de cuántos hay en total. (RN31) *(Criterio agregado en las mejoras: hallazgo H14.)*

### HU09 — Ver el estado del sistema (operador)

*Como operador, quiero ver todas las estaciones y vehículos con su estado.*

- Dado que entro como operador, cuando abro el panel, entonces veo cada estación con su capacidad, anclajes ocupados y libres, y cada vehículo con su código, tipo, estado y estación. (RN10, RN11)
- Dado que soy vecino, cuando intento ver el panel de operador, entonces el sistema me lo niega. (RN04)

### HU10 — Administrar estaciones (operador)

*Como operador, quiero dar de alta estaciones y cambiar su capacidad.*

- Dado que creo la estación "Biblioteca" con capacidad 5, entonces aparece en la lista con 5 anclajes libres. (RN13)
- Dado que la Plaza Central tiene 7 anclajes ocupados, cuando intento bajar su capacidad a 6, entonces el sistema lo rechaza. (RN12)
- Dado que intento crear una estación con un nombre que ya existe, entonces el sistema lo rechaza. (RN13)

### HU11 — Dar de alta vehículos (operador)

*Como operador, quiero dar de alta un vehículo nuevo en una estación.*

- Dado que la Escuela Técnica tiene lugar, cuando doy de alta la bicicleta B-010, entonces queda disponible en esa estación. (RN14)
- Dado que intento dar de alta un monopatín con código B-011, entonces el sistema lo rechaza por formato. (RN14)
- Dado que la estación está llena, cuando intento dar de alta un vehículo allí, entonces el sistema lo rechaza. (RN14)

### HU12 — Mantenimiento de vehículos (operador)

*Como operador, quiero sacar de servicio un vehículo roto y volver a ponerlo cuando esté arreglado.*

- Dado que B-002 está reservado por un vecino, cuando lo mando a mantenimiento, entonces la reserva se cancela, no cuenta como vencida y el vehículo queda en mantenimiento. (RN33)
- Dado que M-001 está en uso, cuando intento mandarlo a mantenimiento, entonces el sistema lo rechaza. (RN33)
- Dado que B-002 está en mantenimiento, cuando lo reactivo, entonces queda disponible en su estación. (RN34)

### HU13 — Registrar pagos (operador)

*Como operador, quiero ver quién debe y registrar los pagos en efectivo.*

- Dado que un vecino debe $1800, cuando registro un pago de $1000, entonces su deuda queda en $800. (RN31, RN32)
- Dado que un vecino debe $800, cuando intento registrar un pago de $900 o de $0, entonces el sistema lo rechaza. (RN32)
- Dado que abro la lista de deudores, entonces veo solo vecinos con deuda mayor a 0, ordenados de mayor a menor deuda. (RN31)
- Dado que toco "Registrar pago", entonces la aplicación me muestra el vecino, el monto, la deuda actual y la que queda, y avisa que no se puede deshacer; el pago se registra recién cuando confirmo, y si vuelvo atrás no se registra nada. (RN32) *(Criterio agregado en las mejoras: hallazgo H04.)*

### HU14 — Cambiar tarifas (operador)

*Como operador, quiero actualizar el precio por fracción de cada tipo de vehículo.*

- Dado que la tarifa de bicicleta es $300, cuando la cambio a $350, entonces los viajes que empiezan después se cobran a $350. (RN26, RN30)
- Dado que intento poner una tarifa de $0 o de $150 000, entonces el sistema lo rechaza. (RN26)

## 6. Casos borde

| Caso | Comportamiento esperado | Regla |
|---|---|---|
| Dos vecinos reservan el último vehículo disponible en el mismo instante. | Una reserva se crea y la otra se rechaza con el aviso de "ya no está disponible". | RN16 |
| Dos pedidos del mismo vecino llegan juntos (reservar dos vehículos distintos). | Solo uno prospera. | RN17 |
| El vecino intenta retirar su vehículo reservado justo después de que vence la reserva. | Si nadie lo reservó, lo retira como vehículo disponible; si otro lo reservó primero, se rechaza. | RN18, RN22 |
| Un viaje dura exactamente 15:00 minutos. | 1 fracción. Con 15:01, 2 fracciones. | RN27 |
| Un viaje dura exactamente 120:00 minutos. | 8 fracciones, sin recargo. Con 120:01, 9 fracciones y la novena al doble. | RN28 |
| Viaje de 1:59 devuelto en otra estación. | Se cobra 1 fracción (no aplica RN29 porque cambió de estación). | RN27, RN29 |
| Reserva hecha a las 21:20. | Se permite; vence a las 21:30. | RN07, RN15 |
| Un vecino cumple 16 años hoy. | Ya puede reservar y retirar monopatines. | RN02 |
| Las 23:30 de Argentina son otro día en UTC. | Las reglas de horario y de días usan siempre la hora de Argentina. | RN06 |
| Deuda de $2999 exactos. | Puede reservar y retirar. Con $3000, no. | RN23 |
| Un vecino con deuda de $3500 tiene un vehículo en uso. | Puede devolverlo; se suma el costo a la deuda. | RN09, RN23 |
| El operador baja la capacidad al número exacto de anclajes ocupados. | Se permite; la estación queda llena. | RN12 |
| Un vehículo reservado vencido se manda a mantenimiento. | La reserva ya estaba vencida (cuenta como vencida) y el vehículo pasa a mantenimiento. | RN18, RN33 |
| Pago igual a la deuda. | Se permite; la deuda queda en 0. | RN32 |

## 7. Pendientes

**Ninguno.** Todas las preguntas abiertas están respondidas en `decisiones.md` (D01 a D23).

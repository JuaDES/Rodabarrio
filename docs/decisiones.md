# RodaBarrio — Decisiones

> Cada decisión tomada con el cliente (Asociación Vecinal Los Aromos), con su pregunta y su respuesta. Ordenadas por tema y numeradas. La spec (`spec.md`) toma de acá las reglas de negocio.

## Reservas

- **D01** — Pregunta: si dos vecinos reservan el mismo vehículo en el mismo momento, ¿quién se lo queda? — Respuesta: el primero que el sistema registra. Al segundo se le informa que el vehículo ya no está disponible y no se crea nada.
- **D02** — Pregunta: ¿cuánto dura una reserva y qué pasa si no se retira? — Respuesta: dura 10 minutos. Si no se retira, vence y el vehículo vuelve a estar disponible en la misma estación.
- **D08** — Pregunta: ¿cuántas reservas y viajes puede tener un vecino a la vez? — Respuesta: una reserva activa o un viaje en curso, nunca las dos cosas ni dos de cada una.
- **D09** — Pregunta: ¿qué pasa con quien deja vencer reservas una y otra vez? — Respuesta: con 3 reservas vencidas en los últimos 7 días, no puede reservar por 24 horas contadas desde el último vencimiento. Puede seguir retirando sin reserva.
- **D18** — Pregunta: ¿se puede cancelar una reserva? — Respuesta: sí, antes de que venza y sin costo. Una cancelación no cuenta como vencida.
- **D20** — Pregunta: cuando el vecino retira el vehículo que reservó, ¿qué pasa con la reserva? — Respuesta: queda como "usada". No cuenta como vencida.

## Viajes y devolución

- **D04** — Pregunta: ¿se puede devolver en una estación llena? — Respuesta: no. Solo se devuelve en una estación con al menos un anclaje libre. Si está llena, el sistema lo avisa y muestra las estaciones con lugar.
- **D05** — Pregunta: ¿hay tiempo máximo de uso? — Respuesta: 120 minutos. No se corta el viaje, pero las fracciones que pasen los 120 minutos se cobran al doble.
- **D12** — Pregunta: ¿qué pasa si el vehículo está roto apenas se retira? — Respuesta: si el viaje dura menos de 2 minutos y se devuelve en la misma estación, no se cobra. Al devolver, el vecino puede informar una falla y el vehículo pasa a mantenimiento.

## Precios, deuda y pagos

- **D03** — Pregunta: ¿cómo se calcula el precio? — Respuesta: por fracciones de 15 minutos; una fracción empezada se cobra completa. Bicicleta $300 y monopatín $500 por fracción.
- **D06** — Pregunta: ¿se puede seguir usando el servicio con deuda? — Respuesta: con una deuda de $3000 o más no se puede reservar ni retirar. Sí se puede devolver lo que se tiene en uso.
- **D07** — Pregunta: ¿cómo se paga? — Respuesta: en efectivo en la asociación. El operador registra el pago en el sistema. No hay pago online.
- **D14** — Pregunta: si cambia la tarifa, ¿qué pasa con los viajes en curso? — Respuesta: cada viaje se cobra con la tarifa vigente cuando empezó.
- **D19** — Pregunta: ¿el pago puede ser parcial o mayor a la deuda? — Respuesta: puede ser parcial, pero nunca mayor a la deuda. Tiene que ser un monto positivo.
- **D23** — Pregunta: ¿los montos tienen centavos? — Respuesta: no. Tarifas, costos, deudas y pagos son pesos enteros (la asociación cobra en efectivo y no maneja monedas). Una tarifa va de $1 a $100 000 por fracción.

## Horario, tiempo y usuarios

- **D10** — Pregunta: ¿en qué horario funciona? — Respuesta: se retira entre las 7:00 y las 21:30 y se reserva entre las 7:00 y las 21:20, todos los días. Devolver se puede a cualquier hora.
- **D11** — Pregunta: ¿hay edad mínima? — Respuesta: 14 años para registrarse; 16 años para usar monopatines (para reservarlos y retirarlos).
- **D16** — Pregunta: ¿con qué hora se cuenta el tiempo? — Respuesta: con la hora de Argentina (America/Argentina/Buenos_Aires). "Los últimos 7 días" son las últimas 168 horas.
- **D17** — Pregunta: ¿cómo se registra un operador? — Respuesta: no se registra desde la web. El primer operador se crea al instalar el sistema con datos que carga quien lo instala.

## Operación

- **D13** — Pregunta: ¿quién marca un vehículo como roto y qué pasa si estaba reservado? — Respuesta: el operador (o el vecino al devolver, D12). El operador puede mandar a mantenimiento un vehículo disponible o reservado, nunca uno en uso. Si estaba reservado, la reserva se cancela y no cuenta como vencida para el vecino.
- **D15** — Pregunta: ¿se puede bajar la capacidad de una estación con vehículos? — Respuesta: sí, pero nunca por debajo de la cantidad de vehículos que tiene en ese momento.
- **D21** — Pregunta: ¿dónde se da de alta un vehículo nuevo? — Respuesta: en una estación con al menos un anclaje libre. El código no se puede repetir.
- **D22** — Pregunta: ¿qué cuenta como anclaje ocupado? — Respuesta: cualquier vehículo que esté en la estación (disponible, reservado o en mantenimiento). Los vehículos en uso no ocupan anclaje.

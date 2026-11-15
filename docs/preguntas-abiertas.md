# RodaBarrio — Preguntas abiertas

> Dudas que dejó el primer pedido del cliente, con la regla que afectan y qué pasaría en el sistema si no se respondieran. Están ordenadas de **mayor a menor impacto**. Todas se llevaron a la Asociación Vecinal Los Aromos y **todas están respondidas**: la respuesta de cada una está en `decisiones.md` con el número indicado.

Pedido original del cliente (antes de las preguntas): *"Queremos una página donde los vecinos vean si hay bicis o monopatines en cada estación, los reserven, los usen y los devuelvan, y que se cobre por el tiempo de uso. Que no se pisen las reservas y que no se devuelvan en estaciones llenas."*

| # | Pregunta | Regla que afecta | Qué pasaría si no se responde | Estado |
|---|---|---|---|---|
| P01 | Si dos vecinos reservan el mismo vehículo en el mismo momento, ¿quién se lo queda? | Reservas | La IA puede dejar confirmadas las dos reservas: dos personas llegan por el mismo vehículo. | Respondida → D01 |
| P02 | ¿Cuánto dura una reserva y qué pasa si el vecino no llega a retirar? | Reservas | Un vehículo queda reservado para siempre y nadie más lo puede usar. | Respondida → D02 |
| P03 | ¿Cómo se calcula el precio: por minuto, por hora o por fracción? ¿Cuánto cuesta cada tipo? | Precios | El sistema inventa un precio (como pasó en el experimento de la clase 1). | Respondida → D03 |
| P04 | ¿Se puede devolver en una estación llena? Si no, ¿qué ve el vecino? | Devolución | Vehículos tirados fuera de los anclajes, que es el problema de hoy. | Respondida → D04 |
| P05 | ¿Hay un tiempo máximo de uso? ¿Qué pasa si se pasa? | Precios / viajes | Un vehículo puede quedar afuera días sin consecuencia. | Respondida → D05 |
| P06 | ¿Qué pasa con la deuda? ¿Se puede seguir usando el servicio debiendo plata? | Deuda | Vecinos con deuda creciente sin límite. | Respondida → D06 |
| P07 | ¿Cómo se paga? ¿Hay pago online? | Deuda / pagos | La IA podría agregar una pasarela de pagos que nadie pidió. | Respondida → D07 |
| P08 | ¿Cuántas reservas y viajes puede tener un vecino al mismo tiempo? | Reservas / viajes | Un vecino podría acaparar todos los vehículos de una estación. | Respondida → D08 |
| P09 | ¿Qué pasa con quien reserva y nunca retira, una y otra vez? | Reservas | Reservas "de juguete" que bloquean vehículos para los demás. | Respondida → D09 |
| P10 | ¿En qué horario funciona el servicio? ¿Se puede devolver fuera de horario? | Horario | Retiros a las 3 de la mañana, o vecinos que no pueden devolver a la noche. | Respondida → D10 |
| P11 | ¿Hay edad mínima? ¿Es la misma para bicicleta y monopatín? | Usuarios | Menores usando monopatines sin control. | Respondida → D11 |
| P12 | ¿Qué pasa si el vehículo está roto apenas lo retiro? | Precios / mantenimiento | Se cobra un viaje que no se pudo hacer y el vehículo roto sigue prestándose. | Respondida → D12 |
| P13 | ¿Quién marca un vehículo como roto? ¿Qué pasa si estaba reservado? | Mantenimiento | Reservas de vehículos que no se pueden usar. | Respondida → D13 |
| P14 | Si el operador cambia la tarifa, ¿qué pasa con los viajes en curso? | Precios | Un vecino retira con un precio y le cobran otro. | Respondida → D14 |
| P15 | ¿Se puede bajar la capacidad de una estación que tiene vehículos? | Estaciones | Estaciones con más vehículos que anclajes. | Respondida → D15 |
| P16 | ¿El tiempo se cuenta con la hora de qué lugar? ¿Qué es "un día" y "una semana"? | Horario / reservas | Reglas que fallan a la noche porque el servidor usa otro huso horario. | Respondida → D16 |
| P17 | ¿Cómo se registra un operador? | Usuarios | Cualquiera podría registrarse como operador desde la web. | Respondida → D17 |
| P18 | ¿Se puede cancelar una reserva? ¿Tiene costo? | Reservas | Vecinos que no pueden liberar un vehículo que ya no necesitan. | Respondida → D18 |
| P19 | ¿El pago puede ser parcial? ¿Puede ser mayor a la deuda? | Pagos | Saldos a favor que nadie sabe cómo usar. | Respondida → D19 |
| P20 | ¿Se cuenta la devolución del vehículo reservado como "usar" la reserva? | Reservas | Una reserva retirada podría contarse como vencida. | Respondida → D20 |

**Preguntas pendientes: 0.**

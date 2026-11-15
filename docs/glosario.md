# RodaBarrio — Glosario

> Definición de cada término del negocio, sin ambigüedades. La spec, el plan, el código y la interfaz usan estos términos con este significado.

| Término | Definición |
|---|---|
| **Vecino** | Usuario registrado que reserva, retira y devuelve vehículos. Tiene 14 años o más. |
| **Operador** | Usuario de la asociación que administra estaciones, vehículos, tarifas y pagos. No se registra desde la web. |
| **Estación** | Lugar fijo del barrio donde se guardan vehículos. Tiene un nombre, una dirección y una capacidad. |
| **Capacidad** | Cantidad de anclajes de una estación. |
| **Anclaje** | Lugar físico para dejar un vehículo en una estación. |
| **Anclaje ocupado** | Anclaje donde hay un vehículo disponible, reservado o en mantenimiento. |
| **Anclaje libre** | Capacidad menos anclajes ocupados. |
| **Estación llena** | Estación sin anclajes libres. |
| **Vehículo** | Bicicleta o monopatín sin motor, identificado por un código único (B-001, M-001). |
| **Vehículo disponible** | Vehículo en una estación que se puede reservar o retirar. |
| **Vehículo reservado** | Vehículo apartado por una reserva activa. Solo lo puede retirar quien lo reservó. |
| **Vehículo en uso** | Vehículo retirado que forma parte de un viaje en curso. No está en ninguna estación. |
| **Vehículo en mantenimiento** | Vehículo que no se puede reservar ni retirar hasta que el operador lo vuelva a poner disponible. |
| **Reserva** | Apartado gratuito de un vehículo disponible por 10 minutos. |
| **Reserva activa** | Reserva que todavía no venció, no se canceló y no se usó. |
| **Reserva usada** | Reserva cuyo vehículo fue retirado por el vecino que la hizo. |
| **Reserva vencida** | Reserva que llegó a su hora de vencimiento sin que el vehículo se retirara. |
| **Reserva cancelada** | Reserva que el vecino canceló, o que se canceló porque el operador mandó el vehículo a mantenimiento. No cuenta como vencida. |
| **Bloqueo de reservas** | Período de 24 horas en el que un vecino no puede reservar por haber dejado vencer 3 reservas en los últimos 7 días. |
| **Viaje** | Uso de un vehículo desde que se retira hasta que se devuelve. |
| **Viaje en curso** | Viaje que empezó y todavía no terminó. |
| **Retirar** | Sacar un vehículo de una estación; empieza el viaje. |
| **Devolver** | Dejar el vehículo en una estación con anclaje libre; termina el viaje. |
| **Falla informada** | Aviso del vecino al devolver de que el vehículo tiene un problema. El vehículo pasa a mantenimiento. |
| **Tarifa** | Precio por fracción según el tipo de vehículo. |
| **Fracción** | Bloque de 15 minutos de un viaje. Una fracción empezada se cobra completa. |
| **Duración máxima** | 120 minutos. Las fracciones posteriores se cobran al doble. |
| **Recargo por demora** | Precio doble de cada fracción que empieza después de los 120 minutos. |
| **Viaje sin cargo** | Viaje de menos de 2 minutos que termina en la misma estación donde empezó. |
| **Costo del viaje** | Monto calculado al devolver con la tarifa vigente al retirar. |
| **Deuda** | Suma de los costos de los viajes del vecino menos los pagos registrados. |
| **Límite de deuda** | $3000. Con esa deuda o más el vecino no puede reservar ni retirar. |
| **Pago** | Monto en efectivo que el vecino entrega en la asociación y que el operador registra. Es mayor a cero y no puede superar la deuda. |
| **Horario de retiro** | De 7:00 a 21:30, hora de Argentina, todos los días. |
| **Horario de reserva** | De 7:00 a 21:20, hora de Argentina, todos los días. |
| **Hora de Argentina** | Zona horaria America/Argentina/Buenos_Aires. Todas las reglas de horario y días la usan. |
| **Últimos 7 días** | Las 168 horas anteriores al momento de la consulta. |

# RodaBarrio — Idea del cliente

> Documento con lo que pidió el cliente, pasado en limpio después de las preguntas y las decisiones (`preguntas-abiertas.md` y `decisiones.md`). No tiene huecos: cada regla tiene su número concreto.

## Quién es el cliente

La **Asociación Vecinal Los Aromos** presta bicicletas y monopatines (sin motor) a los vecinos del barrio para moverse entre cuatro puntos: la plaza, la escuela técnica, el club y la estación de tren. Hoy lo maneja con un grupo de WhatsApp y una planilla: los vecinos escriben "¿hay una bici en la plaza?", un voluntario mira y contesta, y al devolver se anota a mano cuánto tiempo se usó.

## Qué problemas tiene hoy

- Dos vecinos piden el mismo vehículo y uno llega y no hay nada.
- Nadie sabe en tiempo real cuántos vehículos hay en cada estación ni cuántos lugares libres quedan para devolver.
- Se devuelven vehículos en estaciones que ya están llenas y quedan tirados en la vereda.
- El cobro se calcula a ojo y quedan deudas sin registrar.
- Vehículos rotos siguen prestándose porque nadie los marca.

## Qué quiere

Una aplicación web donde el vecino vea la disponibilidad de cada estación, reserve un vehículo, lo retire, lo devuelva en otra estación con lugar y vea cuánto debe; y donde el operador de la asociación administre estaciones, vehículos, mantenimiento y pagos.

## Estaciones y vehículos

- Hay **4 estaciones**, cada una con una cantidad fija de **anclajes** (lugares para dejar vehículos): Plaza Central 10, Escuela Técnica 8, Club Social 6 y Estación de Tren 12.
- Hay dos **tipos de vehículo**: bicicleta y monopatín (sin motor). Cada uno tiene un código pintado (por ejemplo, B-001 o M-001).
- Un vehículo siempre está en una estación, salvo cuando está en uso.
- Un vehículo puede estar **disponible**, **reservado**, **en uso** o **en mantenimiento**.

## Usuarios

- **Vecino:** se registra con nombre, email, contraseña y fecha de nacimiento. Tiene que tener al menos **14 años**. Para usar **monopatines** tiene que tener al menos **16 años**.
- **Operador:** personal de la asociación. No se registra desde la web: el primer operador se crea al instalar el sistema.

## Horario

- El servicio funciona **todos los días**. Se puede **retirar** un vehículo entre las **7:00 y las 21:30**, hora de Argentina. Las reservas se pueden hacer entre las **7:00 y las 21:20**.
- **Devolver** se puede a cualquier hora.

## Reservas

- Un vecino puede reservar un vehículo **disponible** de una estación. La reserva dura **10 minutos** y no tiene costo.
- Mientras dura, el vehículo queda **reservado** y nadie más lo puede reservar ni retirar.
- Si en 10 minutos no lo retira, la reserva **vence** y el vehículo vuelve a estar disponible.
- Un vecino puede tener **una sola reserva activa** y no puede reservar si tiene un viaje en curso.
- El vecino puede **cancelar** su reserva antes de que venza, sin costo.
- Si un vecino deja vencer **3 reservas en los últimos 7 días**, no puede reservar durante **24 horas** desde el último vencimiento. Sí puede retirar sin reserva.
- Si **dos vecinos** intentan reservar el **mismo vehículo** al mismo tiempo, solo uno lo consigue; al otro se le avisa que ya no está disponible.

## Viajes (retiro y devolución)

- Para **retirar**, el vecino elige un vehículo disponible o el que tiene reservado. Al retirar empieza el viaje y el vehículo queda **en uso**.
- Un vecino puede tener **un solo viaje en curso**.
- Para **devolver**, el vecino elige la estación donde lo deja. Solo se puede devolver en una estación con **al menos un anclaje libre**. Si la estación está llena, el sistema lo avisa y muestra las estaciones con lugar.
- Al devolver, el vecino puede **informar una falla**. En ese caso el vehículo pasa a **mantenimiento** en lugar de quedar disponible.

## Precios

- Se cobra por **fracciones de 15 minutos**: **$300** cada fracción en bicicleta y **$500** en monopatín. Una fracción empezada se cobra completa (16 minutos = 2 fracciones).
- Un viaje dura como máximo **120 minutos**. Las fracciones que pasen los 120 minutos se cobran **al doble** (recargo por demora).
- Si el viaje dura **menos de 2 minutos** y se devuelve en **la misma estación**, no se cobra (por ejemplo, si el vehículo estaba roto).
- Las tarifas las puede cambiar el operador. Un viaje se cobra con la tarifa vigente **cuando empezó**.

## Deuda y pagos

- El costo de cada viaje se suma a la **deuda** del vecino. No hay pago online: el vecino paga en efectivo en la asociación y el **operador registra el pago**.
- Con una deuda de **$3000 o más**, el vecino **no puede reservar ni retirar** hasta pagar. Sí puede devolver el vehículo que tiene en uso.

## Operador

- Ve el estado de todas las estaciones y vehículos.
- Da de alta estaciones, cambia la capacidad de una estación (nunca por debajo de la cantidad de vehículos que tiene en ese momento) y da de alta vehículos en una estación con lugar.
- Manda un vehículo a **mantenimiento** si está disponible o reservado (si estaba reservado, la reserva se cancela sin perjudicar al vecino) y lo vuelve a poner **disponible** cuando está arreglado. No puede mandar a mantenimiento un vehículo en uso.
- Ve los vecinos con deuda y **registra pagos** (nunca por más de lo que se debe).
- Cambia las tarifas.

## Qué queda fuera

- Pago online, notificaciones por email o WhatsApp, GPS y mapas, vehículos eléctricos y batería, abonos mensuales.

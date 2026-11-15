-- 001: esquema de RodaBarrio (docs/plan.md, sección 2)

CREATE TABLE usuarios (
  id               serial PRIMARY KEY,
  nombre           text NOT NULL CHECK (char_length(nombre) BETWEEN 1 AND 60),
  email            text NOT NULL UNIQUE,
  password_hash    text NOT NULL,
  fecha_nacimiento date NOT NULL,
  rol              text NOT NULL CHECK (rol IN ('vecino', 'operador')),
  creado_en        timestamptz NOT NULL
);

CREATE TABLE estaciones (
  id        serial PRIMARY KEY,
  nombre    text NOT NULL UNIQUE CHECK (char_length(nombre) BETWEEN 1 AND 60),
  direccion text NOT NULL CHECK (char_length(direccion) BETWEEN 1 AND 120),
  capacidad integer NOT NULL CHECK (capacidad BETWEEN 1 AND 50)            -- RN12
);

CREATE TABLE vehiculos (
  id          serial PRIMARY KEY,
  codigo      text NOT NULL UNIQUE,
  tipo        text NOT NULL CHECK (tipo IN ('bicicleta', 'monopatin')),
  estado      text NOT NULL CHECK (estado IN ('disponible', 'reservado', 'en_uso', 'en_mantenimiento')),
  estacion_id integer REFERENCES estaciones (id),
  -- RN14: formato del código según el tipo
  CONSTRAINT codigo_segun_tipo CHECK (
    (tipo = 'bicicleta' AND codigo ~ '^B-[0-9]{3}$') OR (tipo = 'monopatin' AND codigo ~ '^M-[0-9]{3}$')
  ),
  -- RN10: en uso no está en ninguna estación; cualquier otro estado, sí
  CONSTRAINT estacion_segun_estado CHECK ((estado = 'en_uso') = (estacion_id IS NULL))
);

CREATE TABLE tarifas (
  tipo            text PRIMARY KEY CHECK (tipo IN ('bicicleta', 'monopatin')),
  precio_fraccion integer NOT NULL CHECK (precio_fraccion BETWEEN 1 AND 100000),  -- RN26
  actualizada_en  timestamptz NOT NULL
);

CREATE TABLE reservas (
  id            serial PRIMARY KEY,
  usuario_id    integer NOT NULL REFERENCES usuarios (id),
  vehiculo_id   integer NOT NULL REFERENCES vehiculos (id),
  creada_en     timestamptz NOT NULL,
  vence_en      timestamptz NOT NULL,
  estado        text NOT NULL CHECK (estado IN ('activa', 'usada', 'vencida', 'cancelada')),
  finalizada_en timestamptz,
  CHECK (vence_en > creada_en)
);
-- RN16: una sola reserva activa por vehículo. RN17: una sola por vecino.
CREATE UNIQUE INDEX reserva_activa_por_vehiculo ON reservas (vehiculo_id) WHERE estado = 'activa';
CREATE UNIQUE INDEX reserva_activa_por_usuario ON reservas (usuario_id) WHERE estado = 'activa';
CREATE INDEX reservas_vencidas_por_usuario ON reservas (usuario_id, vence_en) WHERE estado = 'vencida';

CREATE TABLE viajes (
  id                  serial PRIMARY KEY,
  usuario_id          integer NOT NULL REFERENCES usuarios (id),
  vehiculo_id         integer NOT NULL REFERENCES vehiculos (id),
  reserva_id          integer REFERENCES reservas (id),
  estacion_origen_id  integer NOT NULL REFERENCES estaciones (id),
  estacion_destino_id integer REFERENCES estaciones (id),
  inicio              timestamptz NOT NULL,
  fin                 timestamptz,
  precio_fraccion     integer NOT NULL CHECK (precio_fraccion > 0),  -- RN30: tarifa congelada al retirar
  costo               integer CHECK (costo >= 0),
  falla_informada     boolean NOT NULL DEFAULT false,
  estado              text NOT NULL CHECK (estado IN ('en_curso', 'finalizado')),
  CHECK ((estado = 'en_curso') = (fin IS NULL)),
  CHECK ((estado = 'en_curso') = (costo IS NULL))
);
-- RN17: un solo viaje en curso por vecino; un vehículo no puede estar en dos viajes.
CREATE UNIQUE INDEX viaje_en_curso_por_usuario ON viajes (usuario_id) WHERE estado = 'en_curso';
CREATE UNIQUE INDEX viaje_en_curso_por_vehiculo ON viajes (vehiculo_id) WHERE estado = 'en_curso';

CREATE TABLE pagos (
  id          serial PRIMARY KEY,
  usuario_id  integer NOT NULL REFERENCES usuarios (id),
  operador_id integer NOT NULL REFERENCES usuarios (id),
  monto       integer NOT NULL CHECK (monto > 0),  -- RN32
  creado_en   timestamptz NOT NULL
);

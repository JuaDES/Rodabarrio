-- 002: datos iniciales de la Asociación Vecinal Los Aromos (docs/idea.md)

INSERT INTO estaciones (nombre, direccion, capacidad) VALUES
  ('Plaza Central',    'Av. Los Aromos 1200', 10),
  ('Escuela Técnica',  'Las Lilas 350',        8),
  ('Club Social',      'Los Ceibos 870',       6),
  ('Estación de Tren', 'Av. Ferrocarril 50',  12);

INSERT INTO vehiculos (codigo, tipo, estado, estacion_id) VALUES
  ('B-001', 'bicicleta', 'disponible', (SELECT id FROM estaciones WHERE nombre = 'Plaza Central')),
  ('B-002', 'bicicleta', 'disponible', (SELECT id FROM estaciones WHERE nombre = 'Plaza Central')),
  ('B-003', 'bicicleta', 'disponible', (SELECT id FROM estaciones WHERE nombre = 'Plaza Central')),
  ('M-001', 'monopatin', 'disponible', (SELECT id FROM estaciones WHERE nombre = 'Plaza Central')),
  ('B-004', 'bicicleta', 'disponible', (SELECT id FROM estaciones WHERE nombre = 'Escuela Técnica')),
  ('B-005', 'bicicleta', 'disponible', (SELECT id FROM estaciones WHERE nombre = 'Escuela Técnica')),
  ('M-002', 'monopatin', 'disponible', (SELECT id FROM estaciones WHERE nombre = 'Escuela Técnica')),
  ('B-006', 'bicicleta', 'disponible', (SELECT id FROM estaciones WHERE nombre = 'Club Social')),
  ('M-003', 'monopatin', 'disponible', (SELECT id FROM estaciones WHERE nombre = 'Club Social')),
  ('B-007', 'bicicleta', 'disponible', (SELECT id FROM estaciones WHERE nombre = 'Estación de Tren')),
  ('B-008', 'bicicleta', 'disponible', (SELECT id FROM estaciones WHERE nombre = 'Estación de Tren')),
  ('M-004', 'monopatin', 'disponible', (SELECT id FROM estaciones WHERE nombre = 'Estación de Tren'));

INSERT INTO tarifas (tipo, precio_fraccion, actualizada_en) VALUES
  ('bicicleta', 300, now()),
  ('monopatin', 500, now());

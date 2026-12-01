-- Mejora H08 (RN37): "Salir" cierra la sesión en el servidor.
-- Cada usuario tiene un número de versión de sesión y cada token lleva el número con el que se creó.
-- Al salir, el número aumenta: los tokens anteriores de esa cuenta dejan de servir en todos los dispositivos.
ALTER TABLE usuarios ADD COLUMN sesion_version integer NOT NULL DEFAULT 0;

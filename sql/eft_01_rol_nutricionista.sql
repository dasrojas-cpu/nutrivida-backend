-- Agregar el rol nutricionista sin modificar las cuentas existentes.
BEGIN;

INSERT INTO roles (nombre)
VALUES ('nutricionista')
ON CONFLICT (nombre) DO NOTHING;

COMMIT;
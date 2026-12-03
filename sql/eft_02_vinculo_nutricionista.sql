-- Relacionar cada nutricionista con una cuenta de usuario.
-- Las cuentas existentes no se modifican.
BEGIN;

ALTER TABLE nutricionistas
ADD COLUMN IF NOT EXISTS usuario_id INTEGER UNIQUE REFERENCES usuarios(id);

COMMIT;
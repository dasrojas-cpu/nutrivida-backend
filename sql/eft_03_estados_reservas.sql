-- Migracion EFT: estados de las reservas.
-- Conservar las reservas existentes.
BEGIN;

ALTER TABLE reservas
ALTER COLUMN estado SET DEFAULT 'pendiente';

DROP INDEX IF EXISTS idx_reserva_horario;

CREATE UNIQUE INDEX idx_reserva_horario
ON reservas (
    nutricionista_id,
    fecha_reserva,
    hora_reserva
)
WHERE nutricionista_id IS NOT NULL
  AND LOWER(COALESCE(estado, '')) <> 'cancelada';

COMMIT;
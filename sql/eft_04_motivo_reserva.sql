-- EFT Forma D: motivo de la consulta nutricional.
-- Se mantiene nullable para conservar reservas anteriores.

ALTER TABLE reservas
ADD COLUMN IF NOT EXISTS motivo VARCHAR(500);

COMMENT ON COLUMN reservas.motivo IS
'Motivo informado por el paciente al solicitar su cita';
-- EFT Forma D: fichas clinicas y mediciones.
-- Ejecutar exclusivamente en el esquema aislado de pruebas.

BEGIN;

-- Cada ficha pertenece a un paciente y su nutricionista.
CREATE TABLE IF NOT EXISTS fichas_clinicas (
    id SERIAL PRIMARY KEY,

    paciente_id INTEGER NOT NULL
        REFERENCES usuarios(id),

    nutricionista_id INTEGER NOT NULL
        REFERENCES nutricionistas(id),

    antecedentes TEXT NOT NULL DEFAULT '',
    objetivos TEXT NOT NULL DEFAULT '',
    observaciones TEXT NOT NULL DEFAULT '',

    fecha_creacion TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    fecha_actualizacion TIMESTAMPTZ NOT NULL DEFAULT NOW(),

    CONSTRAINT ficha_paciente_nutricionista_unica
        UNIQUE (paciente_id, nutricionista_id)
);

-- Facilitar las consultas de fichas propias.
CREATE INDEX IF NOT EXISTS idx_fichas_paciente
ON fichas_clinicas (paciente_id);

CREATE INDEX IF NOT EXISTS idx_fichas_nutricionista
ON fichas_clinicas (nutricionista_id);

-- Registrar las mediciones de cada sesion.
CREATE TABLE IF NOT EXISTS mediciones_nutricionales (
    id SERIAL PRIMARY KEY,

    ficha_id INTEGER NOT NULL
        REFERENCES fichas_clinicas(id),

    fecha_medicion DATE NOT NULL,

    peso_kg NUMERIC(6,2) NOT NULL
        CHECK (peso_kg > 0 AND peso_kg <= 500),

    talla_cm NUMERIC(6,2) NOT NULL
        CHECK (talla_cm > 0 AND talla_cm <= 250),

    cintura_cm NUMERIC(6,2) NOT NULL
        CHECK (cintura_cm > 0 AND cintura_cm <= 300),

    observaciones TEXT NOT NULL DEFAULT '',

    fecha_creacion TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Consultar el historial de mediciones por fecha.
CREATE INDEX IF NOT EXISTS idx_mediciones_ficha_fecha
ON mediciones_nutricionales (
    ficha_id,
    fecha_medicion DESC,
    id DESC
);

COMMIT;
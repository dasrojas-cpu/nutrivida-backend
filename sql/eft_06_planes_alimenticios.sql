-- NutriVida EFT
-- Modulo de planes alimenticios personalizados
-- Un plan por ficha clinica.

BEGIN;

CREATE TABLE IF NOT EXISTS planes_alimenticios (
    id SERIAL PRIMARY KEY,

    ficha_id INTEGER NOT NULL
        REFERENCES fichas_clinicas(id),

    titulo VARCHAR(120) NOT NULL,
    objetivo TEXT NOT NULL,

    desayuno TEXT NOT NULL DEFAULT '',
    almuerzo TEXT NOT NULL DEFAULT '',
    cena TEXT NOT NULL DEFAULT '',
    colaciones TEXT NOT NULL DEFAULT '',

    recomendaciones TEXT NOT NULL DEFAULT '',

    fecha_creacion TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    fecha_actualizacion TIMESTAMPTZ NOT NULL DEFAULT NOW(),

    CONSTRAINT plan_por_ficha_unico UNIQUE (ficha_id),

    CONSTRAINT plan_titulo_valido
        CHECK (CHAR_LENGTH(TRIM(titulo)) BETWEEN 5 AND 120),

    CONSTRAINT plan_objetivo_valido
        CHECK (CHAR_LENGTH(TRIM(objetivo)) BETWEEN 5 AND 1000)
);

COMMIT;
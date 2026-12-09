const conexion = require('../configuracion/baseDatos');

// Guardar un plan de una ficha autorizada.
async function guardarPlanNutricionista(idUsuario, idFicha, datos) {
    const resultado = await conexion.query(`
        INSERT INTO planes_alimenticios (
            ficha_id, titulo, objetivo, desayuno,
            almuerzo, cena, colaciones, recomendaciones
        )
        SELECT
            f.id, $3, $4, $5, $6, $7, $8, $9
        FROM fichas_clinicas f
        INNER JOIN nutricionistas n
            ON n.id = f.nutricionista_id
        WHERE f.id = $2
          AND n.usuario_id = $1
          AND n.activo = TRUE
        ON CONFLICT (ficha_id)
        DO UPDATE SET
            titulo = EXCLUDED.titulo,
            objetivo = EXCLUDED.objetivo,
            desayuno = EXCLUDED.desayuno,
            almuerzo = EXCLUDED.almuerzo,
            cena = EXCLUDED.cena,
            colaciones = EXCLUDED.colaciones,
            recomendaciones = EXCLUDED.recomendaciones,
            fecha_actualizacion = NOW()
        RETURNING *
    `, [
        idUsuario,
        idFicha,
        datos.titulo,
        datos.objetivo,
        datos.desayuno,
        datos.almuerzo,
        datos.cena,
        datos.colaciones,
        datos.recomendaciones
    ]);

    return resultado.rows[0] || null;
}

// Consultar un plan perteneciente al nutricionista.
async function buscarPlanNutricionista(idUsuario, idFicha) {
    const resultado = await conexion.query(`
        SELECT p.*
        FROM planes_alimenticios p
        INNER JOIN fichas_clinicas f
            ON f.id = p.ficha_id
        INNER JOIN nutricionistas n
            ON n.id = f.nutricionista_id
        WHERE f.id = $2
          AND n.usuario_id = $1
          AND n.activo = TRUE
    `, [idUsuario, idFicha]);

    return resultado.rows[0] || null;
}

// Consultar exclusivamente el plan del paciente.
async function buscarPlanPaciente(idPaciente, idFicha) {
    const resultado = await conexion.query(`
        SELECT p.*
        FROM planes_alimenticios p
        INNER JOIN fichas_clinicas f
            ON f.id = p.ficha_id
        WHERE f.id = $2
          AND f.paciente_id = $1
    `, [idPaciente, idFicha]);

    return resultado.rows[0] || null;
}

module.exports = {
    guardarPlanNutricionista,
    buscarPlanNutricionista,
    buscarPlanPaciente
};
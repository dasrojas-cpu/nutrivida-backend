const conexion = require('../configuracion/baseDatos');

// Registrar una medicion solamente en una ficha
// perteneciente al nutricionista autenticado.
async function registrarMedicion(idUsuario, idFicha, datos) {
    const resultado = await conexion.query(`
        INSERT INTO mediciones_nutricionales (
            ficha_id,
            fecha_medicion,
            peso_kg,
            talla_cm,
            cintura_cm,
            observaciones
        )
        SELECT
            f.id,
            $3::date,
            $4,
            $5,
            $6,
            $7
        FROM fichas_clinicas f
        INNER JOIN nutricionistas n
            ON n.id = f.nutricionista_id
        WHERE f.id = $2
          AND n.usuario_id = $1
          AND n.activo = TRUE
        RETURNING
            id,
            ficha_id,
            TO_CHAR(
                fecha_medicion,
                'YYYY-MM-DD'
            ) AS fecha_medicion,
            peso_kg,
            talla_cm,
            cintura_cm,
            observaciones,
            fecha_creacion
    `, [
        idUsuario,
        idFicha,
        datos.fecha_medicion,
        datos.peso_kg,
        datos.talla_cm,
        datos.cintura_cm,
        datos.observaciones
    ]);

    return resultado.rows[0] || null;
}

// Consultar las mediciones de una ficha
// perteneciente al nutricionista autenticado.
async function listarPorNutricionista(idUsuario, idFicha) {
    const resultado = await conexion.query(`
        SELECT
            m.id,
            m.ficha_id,
            TO_CHAR(
                m.fecha_medicion,
                'YYYY-MM-DD'
            ) AS fecha_medicion,
            m.peso_kg,
            m.talla_cm,
            m.cintura_cm,
            m.observaciones,
            m.fecha_creacion
        FROM mediciones_nutricionales m
        INNER JOIN fichas_clinicas f
            ON f.id = m.ficha_id
        INNER JOIN nutricionistas n
            ON n.id = f.nutricionista_id
        WHERE n.usuario_id = $1
          AND n.activo = TRUE
          AND f.id = $2
        ORDER BY
            m.fecha_medicion DESC,
            m.id DESC
    `, [idUsuario, idFicha]);

    return resultado.rows;
}

// Consultar exclusivamente las mediciones
// pertenecientes al paciente autenticado.
async function listarPorPaciente(idPaciente, idFicha) {
    const resultado = await conexion.query(`
        SELECT
            m.id,
            m.ficha_id,
            TO_CHAR(
                m.fecha_medicion,
                'YYYY-MM-DD'
            ) AS fecha_medicion,
            m.peso_kg,
            m.talla_cm,
            m.cintura_cm,
            m.observaciones,
            m.fecha_creacion
        FROM mediciones_nutricionales m
        INNER JOIN fichas_clinicas f
            ON f.id = m.ficha_id
        WHERE f.paciente_id = $1
          AND f.id = $2
        ORDER BY
            m.fecha_medicion DESC,
            m.id DESC
    `, [idPaciente, idFicha]);

    return resultado.rows;
}

module.exports = {
    registrarMedicion,
    listarPorNutricionista,
    listarPorPaciente
};
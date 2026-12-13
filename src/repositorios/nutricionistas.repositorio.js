const conexion = require('../configuracion/baseDatos');

async function listarNutricionistas() {
    const resultado = await conexion.query(`
        SELECT id, nombre, activo, usuario_id
        FROM nutricionistas
        ORDER BY id
    `);

    return resultado.rows;
}

async function actualizarEstado(id, activo) {
    const resultado = await conexion.query(`
        UPDATE nutricionistas
        SET activo = $2
        WHERE id = $1
        RETURNING id, nombre, activo, usuario_id
    `, [id, activo]);

    return resultado.rows[0] || null;
}

async function buscarNutricionista(id) {
    const resultado = await conexion.query(`
        SELECT id, usuario_id
        FROM nutricionistas
        WHERE id = $1 AND activo = TRUE
    `, [id]);

    return resultado.rows[0] || null;
}

async function buscarUsuario(id) {
    const resultado = await conexion.query(`
        SELECT u.id, r.nombre AS rol
        FROM usuarios u
        INNER JOIN roles r ON r.id = u.rol_id
        WHERE u.id = $1 AND u.activo = TRUE
    `, [id]);

    return resultado.rows[0] || null;
}

async function guardarVinculo(idNutricionista, idUsuario) {
    const resultado = await conexion.query(`
        UPDATE nutricionistas
        SET usuario_id = $2
        WHERE id = $1
          AND activo = TRUE
          AND (usuario_id IS NULL OR usuario_id = $2)
          AND EXISTS (
              SELECT 1
              FROM usuarios u
              INNER JOIN roles r ON r.id = u.rol_id
              WHERE u.id = $2
                AND u.activo = TRUE
                AND r.nombre = 'nutricionista'
          )
        RETURNING id, nombre, usuario_id
    `, [idNutricionista, idUsuario]);

    return resultado.rows[0] || null;
}
async function buscarPorCuenta(idUsuario) {
    const resultado = await conexion.query(`
        SELECT n.id
        FROM nutricionistas n
        INNER JOIN usuarios u ON u.id = n.usuario_id
        INNER JOIN roles r ON r.id = u.rol_id
        WHERE n.usuario_id = $1
          AND n.activo = TRUE
          AND u.activo = TRUE
          AND r.nombre = 'nutricionista'
    `, [idUsuario]);

    return resultado.rows[0] || null;
}

async function listarAgendaPorCuenta(idUsuario) {
    const resultado = await conexion.query(`
        SELECT
            r.id,
            r.nombre_paciente AS paciente,
            r.codigo_servicio,
            s.nombre AS servicio,
            n.nombre AS nutricionista,
            TO_CHAR(r.fecha_reserva, 'YYYY-MM-DD') AS fecha_reserva,
            LEFT(r.hora_reserva::text, 5) AS hora_reserva,
            r.duracion_minutos,
            r.estado
        FROM reservas r
        INNER JOIN nutricionistas n
            ON n.id = r.nutricionista_id
        INNER JOIN servicios s
            ON s.codigo = r.codigo_servicio
        WHERE n.usuario_id = $1
          AND n.activo = TRUE
        ORDER BY r.fecha_reserva ASC, r.hora_reserva ASC
    `, [idUsuario]);

    return resultado.rows;
}
module.exports = {
    listarNutricionistas,
    actualizarEstado,
    buscarNutricionista,
    buscarUsuario,
    guardarVinculo,
    buscarPorCuenta,
    listarAgendaPorCuenta
};

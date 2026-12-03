const conexion = require('../configuracion/baseDatos');

// Actualizar solo una reserva asignada al nutricionista autenticado.
async function actualizarEstado(idReserva, idUsuario, nuevoEstado) {
    const resultado = await conexion.query(`
        UPDATE reservas r
        SET estado = $3
        WHERE r.id = $1
          AND EXISTS (
              SELECT 1
              FROM nutricionistas n
              WHERE n.id = r.nutricionista_id
                AND n.usuario_id = $2
                AND n.activo = TRUE
          )
          AND (
              (
                  $3 = 'confirmada'
                  AND LOWER(r.estado) = 'pendiente'
              )
              OR (
                  $3 = 'cancelada'
                  AND LOWER(r.estado) IN ('pendiente', 'confirmada')
              )
          )
        RETURNING r.id, r.estado
    `, [idReserva, idUsuario, nuevoEstado]);

    return resultado.rows[0] || null;
}

// Comprobar si la reserva pertenece al profesional.
async function buscarReservaAsignada(idReserva, idUsuario) {
    const resultado = await conexion.query(`
        SELECT r.id, r.estado
        FROM reservas r
        INNER JOIN nutricionistas n
            ON n.id = r.nutricionista_id
        WHERE r.id = $1
          AND n.usuario_id = $2
          AND n.activo = TRUE
    `, [idReserva, idUsuario]);

    return resultado.rows[0] || null;
}

module.exports = {
    actualizarEstado,
    buscarReservaAsignada
};
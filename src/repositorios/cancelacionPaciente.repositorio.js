const conexion = require('../configuracion/baseDatos');

// Cancelar una reserva que pertenezca al paciente.
async function cancelarReserva(idReserva, idPaciente) {
    const resultado = await conexion.query(`
        UPDATE reservas
        SET estado = 'cancelada'
        WHERE id = $1
          AND usuario_id = $2
          AND LOWER(estado) IN ('pendiente', 'confirmada')
        RETURNING id, estado
    `, [idReserva, idPaciente]);

    return resultado.rows[0] || null;
}

// Consultar solamente una reserva propia.
async function buscarReservaPropia(idReserva, idPaciente) {
    const resultado = await conexion.query(`
        SELECT id, estado
        FROM reservas
        WHERE id = $1
          AND usuario_id = $2
    `, [idReserva, idPaciente]);

    return resultado.rows[0] || null;
}

module.exports = {
    cancelarReserva,
    buscarReservaPropia
};

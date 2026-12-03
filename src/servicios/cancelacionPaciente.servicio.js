const repositorio = require(
    '../repositorios/cancelacionPaciente.repositorio'
);

// Aplicar las reglas de cancelacion del paciente.
async function cancelarMiReserva(idReserva, idPaciente) {
    const reserva = await repositorio.cancelarReserva(
        idReserva,
        idPaciente
    );

    if (reserva) {
        return { reserva };
    }

    const existente = await repositorio.buscarReservaPropia(
        idReserva,
        idPaciente
    );

    if (!existente) {
        return {
            estadoHttp: 404,
            mensaje: 'Reserva no encontrada'
        };
    }

    return {
        estadoHttp: 409,
        mensaje: 'La reserva ya no puede cancelarse'
    };
}

module.exports = { cancelarMiReserva };

const repositorio = require('../repositorios/estadoReserva.repositorio');

// Confirmar o cancelar una cita del nutricionista autenticado.
async function cambiarEstado(idReserva, idUsuario, nuevoEstado) {
    const reserva = await repositorio.actualizarEstado(
        idReserva,
        idUsuario,
        nuevoEstado
    );

    if (reserva) {
        return { reserva };
    }

    const asignada = await repositorio.buscarReservaAsignada(
        idReserva,
        idUsuario
    );

    if (!asignada) {
        return {
            estadoHttp: 404,
            mensaje: 'Reserva no encontrada'
        };
    }

    return {
        estadoHttp: 409,
        mensaje: 'No se permite cambiar el estado actual de esta cita'
    };
}

module.exports = { cambiarEstado };
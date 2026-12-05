const servicio = require(
    '../servicios/cancelacionPaciente.servicio'
);

// Atender la solicitud del paciente autenticado.
async function cancelarMiReserva(solicitud, respuesta) {
    const id = solicitud.params.id;

    if (
        !/^[1-9][0-9]*$/.test(id) ||
        !Number.isSafeInteger(Number(id)) ||
        Number(id) > 2147483647
    ) {
        return respuesta.status(400).json({
            mensaje: 'Identificador de reserva invalido'
        });
    }

    const resultado = await servicio.cancelarMiReserva(
        Number(id),
        solicitud.usuario.id
    );

    respuesta.set('Cache-Control', 'no-store');

    if (!resultado.reserva) {
        return respuesta.status(resultado.estadoHttp).json({
            mensaje: resultado.mensaje
        });
    }

    return respuesta.status(200).json({
        mensaje: 'Cita cancelada correctamente',
        reserva: resultado.reserva
    });
}

module.exports = { cancelarMiReserva };

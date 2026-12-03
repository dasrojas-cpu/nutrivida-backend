const servicio = require(
    '../servicios/reprogramacionPaciente.servicio'
);

const validacion = require(
    '../validaciones/reprogramacionPaciente.validacion'
);

// Reprogramar una reserva del paciente autenticado.
async function reprogramarReserva(solicitud, respuesta) {
    const idReserva = Number(solicitud.params.id);

    if (
        !/^[1-9][0-9]*$/.test(solicitud.params.id) ||
        !Number.isSafeInteger(idReserva) ||
        idReserva > 2147483647
    ) {
        return respuesta.status(400).json({
            mensaje: 'Identificador de reserva invalido'
        });
    }

    const errorDatos = validacion.validarReprogramacion(
        solicitud.body
    );

    if (errorDatos) {
        return respuesta.status(400).json({
            mensaje: errorDatos
        });
    }

    const resultado = await servicio.reprogramarReserva(
        idReserva,
        solicitud.usuario.id,
        solicitud.body
    );

    respuesta.set('Cache-Control', 'no-store');

    if (resultado.estadoHttp) {
        return respuesta.status(resultado.estadoHttp).json({
            mensaje: resultado.mensaje
        });
    }

    return respuesta.status(200).json({
        mensaje: 'Reserva reprogramada correctamente',
        reserva: resultado.reserva
    });
}

module.exports = { reprogramarReserva };

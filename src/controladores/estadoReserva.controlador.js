const validacion = require('../validaciones/estadoReserva.validacion');
const servicio = require('../servicios/estadoReserva.servicio');

// Procesar la confirmacion o cancelacion de una cita.
async function actualizarEstado(solicitud, respuesta) {
    const error = validacion.validarCambioEstado(
        solicitud.params.id,
        solicitud.body
    );

    if (error) {
        return respuesta.status(400).json({ mensaje: error });
    }

    const resultado = await servicio.cambiarEstado(
        Number(solicitud.params.id),
        solicitud.usuario.id,
        solicitud.body.estado
    );

    respuesta.set('Cache-Control', 'no-store');

    if (!resultado.reserva) {
        return respuesta.status(resultado.estadoHttp).json({
            mensaje: resultado.mensaje
        });
    }

    return respuesta.status(200).json({
        mensaje: 'Estado actualizado correctamente',
        reserva: resultado.reserva
    });
}

module.exports = { actualizarEstado };
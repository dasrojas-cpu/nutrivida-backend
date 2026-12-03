const servicio = require(
    '../servicios/administracionReservas.servicio'
);

const validacion = require(
    '../validaciones/administracionReservas.validacion'
);

// Consultar reservas mediante filtros validados.
async function listarReservas(solicitud, respuesta) {
    const filtros = validacion.validarFiltros(
        solicitud.query
    );

    if (filtros.error) {
        return respuesta.status(400).json({
            mensaje: filtros.error
        });
    }

    const resultado = await servicio.obtenerReservas(filtros);

    respuesta.set('Cache-Control', 'no-store');

    return respuesta.status(200).json(resultado);
}

module.exports = { listarReservas };

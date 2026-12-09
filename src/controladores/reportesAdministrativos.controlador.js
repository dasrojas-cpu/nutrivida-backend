const servicio = require(
    '../servicios/reportesAdministrativos.servicio'
);

// Consultar los indicadores generales de administracion.
async function consultarResumen(solicitud, respuesta) {
    const resultado =
        await servicio.obtenerResumenAdministrativo();

    // Evitar guardar informacion administrativa en cache.
    respuesta.set('Cache-Control', 'no-store');

    return respuesta.status(200).json(resultado);
}

module.exports = {
    consultarResumen
};
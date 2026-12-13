const servicio = require('../servicios/nutricionistas.servicio');

async function listar(solicitud, respuesta) {
    const nutricionistas = await servicio.listarNutricionistas();

    respuesta.status(200).json(nutricionistas);
}

async function actualizarEstado(solicitud, respuesta) {
    const id = Number(solicitud.params.id);
    const activo = solicitud.body?.activo;

    if (!Number.isInteger(id) || id <= 0 || typeof activo !== 'boolean') {
        return respuesta.status(400).json({
            mensaje: 'Identificadores o estado invalidos'
        });
    }

    const resultado = await servicio.actualizarEstado(id, activo);

    if (resultado.estado) {
        return respuesta.status(resultado.estado).json({
            mensaje: resultado.mensaje
        });
    }

    return respuesta.status(200).json({
        mensaje: activo ? 'Perfil activado correctamente' : 'Perfil desactivado correctamente',
        nutricionista: resultado.nutricionista
    });
}

async function vincularUsuario(solicitud, respuesta) {
    const id = Number(solicitud.params.id);
    const datos = solicitud.body;

    const idValido = numero =>
        Number.isInteger(numero) &&
        numero > 0 &&
        numero <= 2147483647;

    if (
        !idValido(id) ||
        !datos ||
        typeof datos !== 'object' ||
        Array.isArray(datos) ||
        Object.keys(datos).length !== 1 ||
        !idValido(datos.usuario_id)
    ) {
        return respuesta.status(400).json({
            mensaje: 'Identificadores invalidos'
        });
    }

    const resultado = await servicio.vincularUsuario(
        id,
        datos.usuario_id
    );

    if (resultado.estado) {
        return respuesta.status(resultado.estado).json({
            mensaje: resultado.mensaje
        });
    }

    return respuesta.status(200).json({
        mensaje: 'Cuenta vinculada correctamente',
        nutricionista: resultado.nutricionista
    });
}
async function listarMisCitas(solicitud, respuesta) {
    const resultado = await servicio.listarMisCitas(
        solicitud.usuario.id
    );

    if (resultado.estado) {
        return respuesta.status(resultado.estado).json({
            mensaje: resultado.mensaje
        });
    }

    respuesta.set('Cache-Control', 'no-store');

    return respuesta.status(200).json(resultado.citas);
}
module.exports = { listar, actualizarEstado, vincularUsuario, listarMisCitas };

const servicio = require(
    '../servicios/medicionesNutricionales.servicio'
);

const validacion = require(
    '../validaciones/medicionesNutricionales.validacion'
);

// Obtener un identificador valido desde la URL.
function obtenerIdentificador(valor) {
    if (
        typeof valor !== 'string' ||
        !/^[1-9][0-9]*$/.test(valor)
    ) {
        return null;
    }

    const identificador = Number(valor);

    return validacion.validarIdentificador(identificador)
        ? identificador
        : null;
}

// Responder errores de validacion o autorizacion.
function responderError(respuesta, resultado) {
    return respuesta.status(resultado.estadoHttp).json({
        mensaje: resultado.mensaje
    });
}

// Registrar una medicion como nutricionista.
async function registrar(solicitud, respuesta) {
    const idFicha = obtenerIdentificador(solicitud.params.id);

    if (!idFicha) {
        return respuesta.status(400).json({
            mensaje: 'Identificador de ficha invalido'
        });
    }

    const resultado = await servicio.registrarMedicion(
        solicitud.usuario.id,
        idFicha,
        solicitud.body
    );

    if (resultado.estadoHttp) {
        return responderError(respuesta, resultado);
    }

    return respuesta.status(201).json({
        medicion: resultado.medicion
    });
}

// Listar mediciones de una ficha del nutricionista.
async function listarNutricionista(solicitud, respuesta) {
    const idFicha = obtenerIdentificador(solicitud.params.id);

    if (!idFicha) {
        return respuesta.status(400).json({
            mensaje: 'Identificador de ficha invalido'
        });
    }

    const resultado =
        await servicio.obtenerMedicionesNutricionista(
            solicitud.usuario.id,
            idFicha
        );

    if (resultado.estadoHttp) {
        return responderError(respuesta, resultado);
    }

    return respuesta.status(200).json({
        mediciones: resultado.mediciones
    });
}

// Listar mediciones de una ficha propia del paciente.
async function listarPaciente(solicitud, respuesta) {
    const idFicha = obtenerIdentificador(solicitud.params.id);

    if (!idFicha) {
        return respuesta.status(400).json({
            mensaje: 'Identificador de ficha invalido'
        });
    }

    const resultado = await servicio.obtenerMedicionesPaciente(
        solicitud.usuario.id,
        idFicha
    );

    if (resultado.estadoHttp) {
        return responderError(respuesta, resultado);
    }

    return respuesta.status(200).json({
        mediciones: resultado.mediciones
    });
}

module.exports = {
    registrar,
    listarNutricionista,
    listarPaciente
};
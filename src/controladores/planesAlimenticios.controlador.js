const servicio = require(
    '../servicios/planesAlimenticios.servicio'
);

const validacion = require(
    '../validaciones/planesAlimenticios.validacion'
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

// Responder errores de validacion y autorizacion.
function responderResultado(respuesta, resultado) {
    if (resultado.estadoHttp) {
        return respuesta.status(resultado.estadoHttp).json({
            mensaje: resultado.mensaje
        });
    }

    return respuesta.status(200).json({
        plan: resultado.plan
    });
}

// Crear o actualizar el plan como nutricionista.
async function guardar(solicitud, respuesta) {
    const idFicha = obtenerIdentificador(
        solicitud.params.id
    );

    if (!idFicha) {
        return respuesta.status(400).json({
            mensaje: 'Identificador de ficha invalido'
        });
    }

    const resultado = await servicio.guardarPlan(
        solicitud.usuario.id,
        idFicha,
        solicitud.body
    );

    return responderResultado(respuesta, resultado);
}

// Consultar el plan como nutricionista.
async function consultarNutricionista(solicitud, respuesta) {
    const idFicha = obtenerIdentificador(
        solicitud.params.id
    );

    if (!idFicha) {
        return respuesta.status(400).json({
            mensaje: 'Identificador de ficha invalido'
        });
    }

    const resultado = await servicio.obtenerPlanNutricionista(
        solicitud.usuario.id,
        idFicha
    );

    return responderResultado(respuesta, resultado);
}

// Consultar el plan como paciente.
async function consultarPaciente(solicitud, respuesta) {
    const idFicha = obtenerIdentificador(
        solicitud.params.id
    );

    if (!idFicha) {
        return respuesta.status(400).json({
            mensaje: 'Identificador de ficha invalido'
        });
    }

    const resultado = await servicio.obtenerPlanPaciente(
        solicitud.usuario.id,
        idFicha
    );

    return responderResultado(respuesta, resultado);
}

module.exports = {
    guardar,
    consultarNutricionista,
    consultarPaciente
};
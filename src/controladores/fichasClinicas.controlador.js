const servicio = require(
    '../servicios/fichasClinicas.servicio'
);

const validacion = require(
    '../validaciones/fichasClinicas.validacion'
);

// Convertir y comprobar identificadores recibidos por URL.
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

// Responder a una operacion sobre una ficha clinica.
function responderFicha(respuesta, resultado, estadoExito = 200) {
    if (resultado.estadoHttp) {
        return respuesta.status(resultado.estadoHttp).json({
            mensaje: resultado.mensaje
        });
    }

    return respuesta.status(estadoExito).json({
        ficha: resultado.ficha
    });
}

// Mostrar pacientes con atencion confirmada.
async function listarPacientesAsignados(solicitud, respuesta) {
    const pacientes = await servicio.obtenerPacientesAsignados(
        solicitud.usuario.id
    );

    return respuesta.status(200).json({ pacientes });
}

// Crear una ficha clinica para un paciente asignado.
async function crearFicha(solicitud, respuesta) {
    const idPaciente = obtenerIdentificador(
        solicitud.params.idPaciente
    );

    if (!idPaciente) {
        return respuesta.status(400).json({
            mensaje: 'Identificador de paciente invalido'
        });
    }

    const resultado = await servicio.crearFicha(
        solicitud.usuario.id,
        idPaciente,
        solicitud.body
    );

    return responderFicha(respuesta, resultado, 201);
}

// Listar las fichas del nutricionista autenticado.
async function listarFichasNutricionista(solicitud, respuesta) {
    const fichas = await servicio.obtenerFichasNutricionista(
        solicitud.usuario.id
    );

    return respuesta.status(200).json({ fichas });
}

// Consultar una ficha asignada al nutricionista.
async function buscarFichaNutricionista(solicitud, respuesta) {
    const idFicha = obtenerIdentificador(solicitud.params.id);

    if (!idFicha) {
        return respuesta.status(400).json({
            mensaje: 'Identificador de ficha invalido'
        });
    }

    const resultado = await servicio.obtenerFichaNutricionista(
        solicitud.usuario.id,
        idFicha
    );

    return responderFicha(respuesta, resultado);
}

// Editar una ficha del nutricionista autenticado.
async function actualizarFicha(solicitud, respuesta) {
    const idFicha = obtenerIdentificador(solicitud.params.id);

    if (!idFicha) {
        return respuesta.status(400).json({
            mensaje: 'Identificador de ficha invalido'
        });
    }

    const resultado = await servicio.actualizarFicha(
        solicitud.usuario.id,
        idFicha,
        solicitud.body
    );

    return responderFicha(respuesta, resultado);
}

// Mostrar las fichas propias del paciente autenticado.
async function listarFichasPaciente(solicitud, respuesta) {
    const fichas = await servicio.obtenerFichasPaciente(
        solicitud.usuario.id
    );

    return respuesta.status(200).json({ fichas });
}

// Consultar solamente una ficha propia del paciente.
async function buscarFichaPaciente(solicitud, respuesta) {
    const idFicha = obtenerIdentificador(solicitud.params.id);

    if (!idFicha) {
        return respuesta.status(400).json({
            mensaje: 'Identificador de ficha invalido'
        });
    }

    const resultado = await servicio.obtenerFichaPaciente(
        solicitud.usuario.id,
        idFicha
    );

    return responderFicha(respuesta, resultado);
}

module.exports = {
    listarPacientesAsignados,
    crearFicha,
    listarFichasNutricionista,
    buscarFichaNutricionista,
    actualizarFicha,
    listarFichasPaciente,
    buscarFichaPaciente
};

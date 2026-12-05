const repositorio = require(
    '../repositorios/medicionesNutricionales.repositorio'
);

const repositorioFichas = require(
    '../repositorios/fichasClinicas.repositorio'
);

const validacion = require(
    '../validaciones/medicionesNutricionales.validacion'
);

// Registrar una medicion en una ficha del nutricionista.
async function registrarMedicion(idUsuario, idFicha, datos) {
    if (!validacion.validarIdentificador(idFicha)) {
        return {
            estadoHttp: 400,
            mensaje: 'Identificador de ficha invalido'
        };
    }

    const errorDatos = validacion.validarDatosMedicion(datos);

    if (errorDatos) {
        return {
            estadoHttp: 400,
            mensaje: errorDatos
        };
    }

    // Impedir registrar datos en fichas de otro profesional.
    const ficha = await repositorioFichas.buscarFichaNutricionista(
        idUsuario,
        idFicha
    );

    if (!ficha) {
        return {
            estadoHttp: 404,
            mensaje: 'Ficha clinica no encontrada'
        };
    }

    const medicion = await repositorio.registrarMedicion(
        idUsuario,
        idFicha,
        validacion.prepararDatosMedicion(datos)
    );

    if (!medicion) {
        return {
            estadoHttp: 404,
            mensaje: 'Ficha clinica no disponible'
        };
    }

    return { medicion };
}

// Consultar las mediciones de una ficha del nutricionista.
async function obtenerMedicionesNutricionista(idUsuario, idFicha) {
    if (!validacion.validarIdentificador(idFicha)) {
        return {
            estadoHttp: 400,
            mensaje: 'Identificador de ficha invalido'
        };
    }

    const ficha = await repositorioFichas.buscarFichaNutricionista(
        idUsuario,
        idFicha
    );

    if (!ficha) {
        return {
            estadoHttp: 404,
            mensaje: 'Ficha clinica no encontrada'
        };
    }

    const mediciones = await repositorio.listarPorNutricionista(
        idUsuario,
        idFicha
    );

    return { mediciones };
}

// Consultar las mediciones de una ficha propia del paciente.
async function obtenerMedicionesPaciente(idPaciente, idFicha) {
    if (!validacion.validarIdentificador(idFicha)) {
        return {
            estadoHttp: 400,
            mensaje: 'Identificador de ficha invalido'
        };
    }

    const ficha = await repositorioFichas.buscarFichaPaciente(
        idPaciente,
        idFicha
    );

    if (!ficha) {
        return {
            estadoHttp: 404,
            mensaje: 'Ficha clinica no encontrada'
        };
    }

    const mediciones = await repositorio.listarPorPaciente(
        idPaciente,
        idFicha
    );

    return { mediciones };
}

module.exports = {
    registrarMedicion,
    obtenerMedicionesNutricionista,
    obtenerMedicionesPaciente
};
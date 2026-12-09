const repositorio = require(
    '../repositorios/planesAlimenticios.repositorio'
);

const repositorioFichas = require(
    '../repositorios/fichasClinicas.repositorio'
);

const validacion = require(
    '../validaciones/planesAlimenticios.validacion'
);

// Comprobar el identificador de la ficha clinica.
function validarFicha(idFicha) {
    if (!validacion.validarIdentificador(idFicha)) {
        return {
            estadoHttp: 400,
            mensaje: 'Identificador de ficha invalido'
        };
    }

    return null;
}

// Crear o actualizar el plan de un paciente asignado.
async function guardarPlan(idUsuario, idFicha, datos) {
    const errorFicha = validarFicha(idFicha);

    if (errorFicha) {
        return errorFicha;
    }

    const errorDatos = validacion.validarDatosPlan(datos);

    if (errorDatos) {
        return {
            estadoHttp: 400,
            mensaje: errorDatos
        };
    }

    // Comprobar que la ficha pertenece al nutricionista.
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

    const plan = await repositorio.guardarPlanNutricionista(
        idUsuario,
        idFicha,
        validacion.prepararDatosPlan(datos)
    );

    if (!plan) {
        return {
            estadoHttp: 404,
            mensaje: 'Ficha clinica no disponible'
        };
    }

    return { plan };
}

// Consultar el plan desde la cuenta del nutricionista.
async function obtenerPlanNutricionista(idUsuario, idFicha) {
    const errorFicha = validarFicha(idFicha);

    if (errorFicha) {
        return errorFicha;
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

    const plan = await repositorio.buscarPlanNutricionista(
        idUsuario,
        idFicha
    );

    return { plan };
}

// Consultar el plan desde la cuenta del paciente.
async function obtenerPlanPaciente(idPaciente, idFicha) {
    const errorFicha = validarFicha(idFicha);

    if (errorFicha) {
        return errorFicha;
    }

    // El paciente solo puede acceder a su propia ficha.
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

    const plan = await repositorio.buscarPlanPaciente(
        idPaciente,
        idFicha
    );

    return { plan };
}

module.exports = {
    guardarPlan,
    obtenerPlanNutricionista,
    obtenerPlanPaciente
};
const repositorio = require(
    '../repositorios/fichasClinicas.repositorio'
);

const validacion = require(
    '../validaciones/fichasClinicas.validacion'
);

// Mostrar los pacientes asignados al nutricionista.
async function obtenerPacientesAsignados(idUsuario) {
    return repositorio.listarPacientesAsignados(idUsuario);
}

// Crear una ficha clinica de un paciente asignado.
async function crearFicha(idUsuario, idPaciente, datos) {
    if (!validacion.validarIdentificador(idPaciente)) {
        return {
            estadoHttp: 400,
            mensaje: 'Identificador de paciente invalido'
        };
    }

    const errorDatos = validacion.validarDatosFicha(datos);

    if (errorDatos) {
        return {
            estadoHttp: 400,
            mensaje: errorDatos
        };
    }

    const datosPreparados =
        validacion.prepararDatosFicha(datos);

    try {
        const ficha = await repositorio.crearFicha(
            idUsuario,
            idPaciente,
            datosPreparados
        );

        if (!ficha) {
            return {
                estadoHttp: 404,
                mensaje: 'Paciente no encontrado o no asignado'
            };
        }

        return { ficha };

    } catch (error) {
        // Impedir fichas duplicadas por profesional y paciente.
        if (
            error.code === '23505' &&
            error.constraint ===
                'ficha_paciente_nutricionista_unica'
        ) {
            return {
                estadoHttp: 409,
                mensaje: 'Ya existe una ficha para este paciente'
            };
        }

        throw error;
    }
}

// Mostrar las fichas del nutricionista autenticado.
async function obtenerFichasNutricionista(idUsuario) {
    return repositorio.listarFichasNutricionista(idUsuario);
}

// Consultar una ficha del nutricionista.
async function obtenerFichaNutricionista(idUsuario, idFicha) {
    const ficha = await repositorio.buscarFichaNutricionista(
        idUsuario,
        idFicha
    );

    if (!ficha) {
        return {
            estadoHttp: 404,
            mensaje: 'Ficha clinica no encontrada'
        };
    }

    return { ficha };
}

// Actualizar solamente una ficha propia.
async function actualizarFicha(idUsuario, idFicha, datos) {
    const errorDatos = validacion.validarDatosFicha(datos);

    if (errorDatos) {
        return {
            estadoHttp: 400,
            mensaje: errorDatos
        };
    }

    const ficha = await repositorio.actualizarFicha(
        idUsuario,
        idFicha,
        validacion.prepararDatosFicha(datos)
    );

    if (!ficha) {
        return {
            estadoHttp: 404,
            mensaje: 'Ficha clinica no encontrada'
        };
    }

    return { ficha };
}

// Consultar las fichas del paciente autenticado.
async function obtenerFichasPaciente(idPaciente) {
    return repositorio.listarFichasPaciente(idPaciente);
}

// Consultar una ficha propia del paciente.
async function obtenerFichaPaciente(idPaciente, idFicha) {
    const ficha = await repositorio.buscarFichaPaciente(
        idPaciente,
        idFicha
    );

    if (!ficha) {
        return {
            estadoHttp: 404,
            mensaje: 'Ficha clinica no encontrada'
        };
    }

    return { ficha };
}

module.exports = {
    obtenerPacientesAsignados,
    crearFicha,
    obtenerFichasNutricionista,
    obtenerFichaNutricionista,
    actualizarFicha,
    obtenerFichasPaciente,
    obtenerFichaPaciente
};

const repositorio = require('../repositorios/nutricionistas.repositorio');

async function listarNutricionistas() {
    return repositorio.listarNutricionistas();
}

async function actualizarEstado(id, activo) {
    const nutricionista = await repositorio.actualizarEstado(id, activo);

    if (!nutricionista) {
        return { estado: 404, mensaje: 'Nutricionista no encontrado' };
    }

    return { nutricionista };
}

async function vincularUsuario(idNutricionista, idUsuario) {
    const nutricionista = await repositorio.buscarNutricionista(
        idNutricionista
    );

    if (!nutricionista) {
        return { estado: 404, mensaje: 'Nutricionista no encontrado' };
    }

    const usuario = await repositorio.buscarUsuario(idUsuario);

    if (!usuario) {
        return { estado: 404, mensaje: 'Usuario no encontrado' };
    }

    if (usuario.rol !== 'nutricionista') {
        return {
            estado: 409,
            mensaje: 'La cuenta debe tener rol nutricionista'
        };
    }

    try {
        const vinculo = await repositorio.guardarVinculo(
            idNutricionista,
            idUsuario
        );

        if (!vinculo) {
            return {
                estado: 409,
                mensaje: 'El nutricionista ya tiene otra cuenta vinculada'
            };
        }

        return { nutricionista: vinculo };
    } catch (error) {
        if (error.code === '23505') {
            return {
                estado: 409,
                mensaje: 'La cuenta ya esta vinculada a otro nutricionista'
            };
        }

        throw error;
    }
}
async function listarMisCitas(idUsuario) {
    const nutricionista = await repositorio.buscarPorCuenta(idUsuario);

    if (!nutricionista) {
        return {
            estado: 403,
            mensaje: 'La cuenta no tiene un nutricionista asignado'
        };
    }

    const citas = await repositorio.listarAgendaPorCuenta(idUsuario);

    return { citas };
}
module.exports = {
    listarNutricionistas,
    actualizarEstado,
    vincularUsuario,
    listarMisCitas
};


const repositorio = require(
    '../repositorios/usuarios.repositorio'
);

const seguridad = require(
    '../seguridad/contrasenas'
);

const modelo = require(
    '../modelos/usuarios.modelo'
);

// Preparar los datos de un usuario
function prepararDatosUsuario(datos) {
    return {
        nombre: datos.nombre.trim(),
        apellido: datos.apellido.trim(),
        correo: datos.correo.trim().toLowerCase(),
        rol: datos.rol
    };
}

// Crear un usuario y proteger su contrasena
async function guardarUsuario(datos, rol) {
    const hash = await seguridad.protegerContrasena(
        datos.contrasena
    );

    const usuario = {
        ...prepararDatosUsuario({
            ...datos,
            rol
        }),
        hash
    };

    const resultado = await repositorio.crearUsuario(
        usuario
    );

    if (!resultado) {
        return null;
    }

    return modelo.representarUsuario(
        resultado,
        resultado.rol
    );
}

// Registrar un nuevo paciente
async function registrarUsuario(datos) {
    return guardarUsuario(datos, 'paciente');
}

// Crear un usuario desde la administracion
async function crearUsuarioAdministrativo(datos) {
    return guardarUsuario(datos, datos.rol);
}

// Listar todos los usuarios
async function listarUsuarios() {
    const usuarios = await repositorio.listarUsuarios();

    return usuarios.map(usuario =>
        modelo.representarUsuario(
            usuario,
            usuario.rol
        )
    );
}

// Consultar un usuario por identificador
async function obtenerUsuario(id) {
    const usuario = await repositorio.buscarPorId(id);

    if (!usuario) {
        return null;
    }

    return modelo.representarUsuario(
        usuario,
        usuario.rol
    );
}

// Actualizar los datos personales y el rol
async function actualizarUsuario(id, datos) {
    const usuario = prepararDatosUsuario(datos);

    const resultado = await repositorio.actualizarUsuario(
        id,
        usuario
    );

    if (!resultado) {
        return null;
    }

    if (resultado.error) {
        return resultado;
    }

    return modelo.representarUsuario(
        resultado,
        resultado.rol
    );
}

// Cambiar el estado de una cuenta
async function cambiarEstadoUsuario(id, activo) {
    const resultado = await repositorio.cambiarEstadoUsuario(
        id,
        activo
    );

    if (!resultado) {
        return null;
    }

    return modelo.representarUsuario(
        resultado,
        resultado.rol
    );
}

// Desactivar un usuario
async function desactivarUsuario(id) {
    return repositorio.desactivarUsuario(id);
}

module.exports = {
    registrarUsuario,
    crearUsuarioAdministrativo,
    listarUsuarios,
    obtenerUsuario,
    actualizarUsuario,
    desactivarUsuario,
    cambiarEstadoUsuario
};

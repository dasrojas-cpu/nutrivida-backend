const servicio = require(
    '../servicios/usuarios.servicio'
);

const validacion = require(
    '../validaciones/usuarios.validacion'
);

// Registrar un nuevo paciente
async function registrar(solicitud, respuesta) {
    const error = validacion.validarRegistro(
        solicitud.body
    );

    if (error) {
        return respuesta.status(400).json({
            mensaje: error
        });
    }

    const usuario = await servicio.registrarUsuario(
        solicitud.body
    );

    if (!usuario) {
        return respuesta.status(409).json({
            mensaje: 'El correo ya se encuentra registrado'
        });
    }

    respuesta.status(201).json({
        mensaje: 'Usuario registrado correctamente',
        usuario: usuario
    });
}

// Crear un usuario desde la administracion
async function crear(solicitud, respuesta) {
    const error = validacion.validarCreacionAdministrativa(
        solicitud.body
    );

    if (error) {
        return respuesta.status(400).json({
            mensaje: error
        });
    }

    const usuario = await servicio.crearUsuarioAdministrativo(
        solicitud.body
    );

    if (!usuario) {
        return respuesta.status(409).json({
            mensaje: 'El correo ya se encuentra registrado'
        });
    }

    respuesta.status(201).json({
        mensaje: 'Usuario creado correctamente',
        usuario: usuario
    });
}

// Listar todos los usuarios
async function listar(solicitud, respuesta) {
    const usuarios = await servicio.listarUsuarios();

    respuesta.status(200).json({
        total: usuarios.length,
        usuarios: usuarios
    });
}

// Consultar un usuario por identificador
async function buscar(solicitud, respuesta) {
    const error = validacion.validarIdUsuario(
        solicitud.params.id
    );

    if (error) {
        return respuesta.status(400).json({
            mensaje: error
        });
    }

    const usuario = await servicio.obtenerUsuario(
        Number(solicitud.params.id)
    );

    if (!usuario) {
        return respuesta.status(404).json({
            mensaje: 'Usuario no encontrado'
        });
    }

    respuesta.status(200).json({
        usuario: usuario
    });
}

// Activar o desactivar una cuenta de usuario
async function cambiarEstado(solicitud, respuesta) {
    const error = validacion.validarIdUsuario(
        solicitud.params.id
    );

    if (error) {
        return respuesta.status(400).json({
            mensaje: error
        });
    }

    const activo = solicitud.body?.activo;

    if (typeof activo !== 'boolean') {
        return respuesta.status(400).json({
            mensaje: 'El estado debe ser verdadero o falso'
        });
    }

    if (!activo &&
        Number(solicitud.params.id) === Number(solicitud.usuario?.id)) {
        return respuesta.status(400).json({
            mensaje: 'No puedes desactivar tu propia cuenta'
        });
    }

    const usuario = await servicio.cambiarEstadoUsuario(
        Number(solicitud.params.id),
        activo
    );

    if (!usuario) {
        return respuesta.status(404).json({
            mensaje: 'Usuario no encontrado'
        });
    }

    respuesta.status(200).json({
        mensaje: activo
            ? 'Cuenta activada correctamente'
            : 'Cuenta desactivada correctamente',
        usuario
    });
}

// Actualizar los datos personales
async function actualizar(solicitud, respuesta) {
    const errorId = validacion.validarIdUsuario(
        solicitud.params.id
    );

    if (errorId) {
        return respuesta.status(400).json({
            mensaje: errorId
        });
    }

    const errorDatos = validacion.validarActualizacion(
        solicitud.body
    );

    if (errorDatos) {
        return respuesta.status(400).json({
            mensaje: errorDatos
        });
    }

    const usuario = await servicio.actualizarUsuario(
        Number(solicitud.params.id),
        solicitud.body
    );

    if (usuario && usuario.error === 'duplicado') {
        return respuesta.status(409).json({
            mensaje: 'El correo ya se encuentra registrado'
        });
    }

    if (!usuario) {
        return respuesta.status(404).json({
            mensaje: 'Usuario no encontrado'
        });
    }

    respuesta.status(200).json({
        mensaje: 'Usuario actualizado correctamente',
        usuario: usuario
    });
}

// Desactivar un usuario
async function eliminar(solicitud, respuesta) {
    const error = validacion.validarIdUsuario(
        solicitud.params.id
    );

    if (error) {
        return respuesta.status(400).json({
            mensaje: error
        });
    }

    const resultado = await servicio.desactivarUsuario(
        Number(solicitud.params.id)
    );

    if (!resultado) {
        return respuesta.status(404).json({
            mensaje: 'Usuario no encontrado o ya desactivado'
        });
    }

    respuesta.status(204).end();
}

module.exports = {
    registrar,
    crear,
    listar,
    buscar,
    actualizar,
    eliminar,
    cambiarEstado
};

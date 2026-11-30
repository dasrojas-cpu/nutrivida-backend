
const dominiosPermitidos = [
    'duocuc.cl',
    'profesorduoc.cl',
    'gmail.com',
    'hotmail.com'
];

// Validar los datos personales
function validarDatosPersonales(datos) {
    if (!datos || typeof datos !== 'object' ||
        Array.isArray(datos)) {
        return 'Datos de usuario invalidos';
    }

    const campos = ['nombre', 'apellido', 'correo'];

    if (Object.keys(datos).some(
        campo => !campos.includes(campo)
    )) {
        return 'Existen campos no permitidos';
    }

    for (const campo of campos) {
        if (typeof datos[campo] !== 'string' ||
            !datos[campo].trim()) {
            return 'Todos los campos son obligatorios';
        }
    }

    if (datos.nombre.trim().length > 100 ||
        datos.apellido.trim().length > 100) {
        return 'Nombre o apellido demasiado largo';
    }

    const correo = datos.correo.trim().toLowerCase();

    const formatoCorreo = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    if (!formatoCorreo.test(correo) ||
        correo.length > 255) {
        return 'Correo electronico invalido';
    }

    const dominio = correo.split('@')[1];

    if (!dominiosPermitidos.includes(dominio)) {
        return 'Dominio de correo no permitido';
    }

    return null;
}

// Validar el registro publico de un paciente
function validarRegistro(datos) {
    if (!datos || typeof datos !== 'object' ||
        Array.isArray(datos)) {
        return 'Datos de registro invalidos';
    }

    const campos = [
        'nombre',
        'apellido',
        'correo',
        'contrasena'
    ];

    if (Object.keys(datos).some(
        campo => !campos.includes(campo)
    )) {
        return 'Existen campos no permitidos';
    }

    const error = validarDatosPersonales({
        nombre: datos.nombre,
        apellido: datos.apellido,
        correo: datos.correo
    });

    if (error) {
        return error;
    }

    if (typeof datos.contrasena !== 'string' ||
        !datos.contrasena.trim() ||
        datos.contrasena.length < 15 ||
        datos.contrasena.length > 128) {
        return 'La contrasena debe tener entre 15 y 128 caracteres';
    }

    return null;
}

// Validar la creacion administrativa de usuarios
function validarCreacionAdministrativa(datos) {
    if (!datos || typeof datos !== 'object' ||
        Array.isArray(datos)) {
        return 'Datos de usuario invalidos';
    }

    const camposPermitidos = [
        'nombre',
        'apellido',
        'correo',
        'contrasena',
        'rol'
    ];

    if (Object.keys(datos).some(
        campo => !camposPermitidos.includes(campo)
    )) {
        return 'Existen campos no permitidos';
    }

    const error = validarDatosPersonales({
        nombre: datos.nombre,
        apellido: datos.apellido,
        correo: datos.correo
    });

    if (error) {
        return error;
    }

    if (typeof datos.contrasena !== 'string' ||
        !datos.contrasena.trim() ||
        datos.contrasena.length < 15 ||
        datos.contrasena.length > 128) {
        return 'La contrasena debe tener entre 15 y 128 caracteres';
    }

    const rolesPermitidos = [
        'paciente',
        'administrador',
        'nutricionista'
    ];

    if (typeof datos.rol !== 'string' ||
        !rolesPermitidos.includes(datos.rol)) {
        return 'Rol de usuario invalido';
    }

    return null;
}

// Validar la actualizacion de un usuario
function validarActualizacion(datos) {
    if (!datos || typeof datos !== 'object' ||
        Array.isArray(datos)) {
        return 'Datos de usuario invalidos';
    }

    const camposPermitidos = [
        'nombre',
        'apellido',
        'correo',
        'rol'
    ];

    if (Object.keys(datos).some(
        campo => !camposPermitidos.includes(campo)
    )) {
        return 'Existen campos no permitidos';
    }

    const error = validarDatosPersonales({
        nombre: datos.nombre,
        apellido: datos.apellido,
        correo: datos.correo
    });

    if (error) {
        return error;
    }

    if (!['paciente', 'administrador', 'nutricionista'].includes(datos.rol)) {
        return 'Rol de usuario invalido';
    }

    return null;
    }

// Validar el identificador de un usuario
function validarIdUsuario(id) {
    if (typeof id !== 'string' ||
        !/^[1-9][0-9]*$/.test(id)) {
        return 'Identificador de usuario invalido';
    }

    const numero = Number(id);

    if (!Number.isSafeInteger(numero) ||
        numero > 2147483647) {
        return 'Identificador de usuario invalido';
    }

    return null;
}

module.exports = {
    validarRegistro,
    validarCreacionAdministrativa,
    validarActualizacion,
    validarIdUsuario
};

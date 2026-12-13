const { Router } = require('express');

const controlador = require(
    '../controladores/usuarios.controlador'
);

const autenticacion = require(
    '../seguridad/autenticacion'
);

const permisos = require(
    '../seguridad/permisos'
);

const enrutador = Router();

// Seguridad exclusiva para administradores
const accesoAdministrador = [
    autenticacion.autenticar,
    permisos.permitirRoles('administrador')
];

// Crear un usuario
enrutador.post(
    '/',
    ...accesoAdministrador,
    controlador.crear
);

// Listar usuarios
enrutador.get(
    '/',
    ...accesoAdministrador,
    controlador.listar
);

// Cambiar estado de una cuenta
enrutador.put(
    '/:id/estado',
    ...accesoAdministrador,
    controlador.cambiarEstado
);

// Consultar usuario por identificador
enrutador.get(
    '/:id',
    ...accesoAdministrador,
    controlador.buscar
);

// Actualizar usuario
enrutador.put(
    '/:id',
    ...accesoAdministrador,
    controlador.actualizar
);

// Desactivar usuario
enrutador.delete(
    '/:id',
    ...accesoAdministrador,
    controlador.eliminar
);

module.exports = enrutador;

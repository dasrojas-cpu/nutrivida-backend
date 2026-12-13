const express = require('express');
const controlador = require('../controladores/nutricionistas.controlador');

const autenticacion = require('../seguridad/autenticacion');
const permisos = require('../seguridad/permisos');
const rutas = express.Router();

rutas.get('/', controlador.listar);

rutas.get(
    '/mis-citas',
    autenticacion.autenticar,
    permisos.permitirRoles('nutricionista'),
    controlador.listarMisCitas
);


rutas.put(
    '/:id/estado',
    autenticacion.autenticar,
    permisos.permitirRoles('administrador'),
    controlador.actualizarEstado
);

rutas.put(
    '/:id/usuario',
    autenticacion.autenticar,
    permisos.permitirRoles('administrador'),
    controlador.vincularUsuario
);
module.exports = rutas;

const { Router } = require('express');

const controlador = require(
    '../controladores/reportesAdministrativos.controlador'
);

const autenticacion = require(
    '../seguridad/autenticacion'
);

const permisos = require(
    '../seguridad/permisos'
);

const enrutador = Router();

// Exigir autenticacion y rol administrador.
enrutador.use(autenticacion.autenticar);

enrutador.use(
    permisos.permitirRoles('administrador')
);

// Consultar indicadores generales de NutriVida.
enrutador.get(
    '/resumen',
    controlador.consultarResumen
);

module.exports = enrutador;
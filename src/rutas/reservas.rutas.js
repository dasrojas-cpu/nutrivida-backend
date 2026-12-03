const controladorReprogramacion = require(
    '../controladores/reprogramacionPaciente.controlador'
);
const controladorEstado = require('../controladores/estadoReserva.controlador');
const { Router } = require('express');

const controlador = require(
    '../controladores/reservas.controlador'
);

const autenticacion = require(
    '../seguridad/autenticacion'
);

const permisos = require(
    '../seguridad/permisos'
);

const enrutador = Router();

// Todas las reservas requieren autenticacion
enrutador.use(autenticacion.autenticar);

// Agendar una reserva como paciente
enrutador.post(
    '/',
    permisos.permitirRoles('paciente'),
    controlador.agendar
);

// Consultar las reservas propias
enrutador.get(
    '/',
    permisos.permitirRoles(
        'paciente',
        'administrador'
    ),
    controlador.listarMisReservas
);

// Solo el nutricionista asignado puede cambiar el estado de una cita.
enrutador.patch(
    '/:id/estado',
    permisos.permitirRoles('nutricionista'),
    controladorEstado.actualizarEstado
);

// Permitir que el paciente cancele solamente sus propias citas.
const controladorCancelacion = require(
    '../controladores/cancelacionPaciente.controlador'
);

enrutador.patch(
    '/:id/cancelar',
    permisos.permitirRoles('paciente'),
    controladorCancelacion.cancelarMiReserva
);


// Consultar todas las reservas como administrador.
const controladorAdministracion = require(
    '../controladores/administracionReservas.controlador'
);

enrutador.get(
    '/administracion',
    permisos.permitirRoles('administrador'),
    controladorAdministracion.listarReservas
);


// Solo el paciente puede reprogramar sus propias citas.
enrutador.patch(
    '/:id/reprogramar',
    permisos.permitirRoles('paciente'),
    controladorReprogramacion.reprogramarReserva
);

module.exports = enrutador;

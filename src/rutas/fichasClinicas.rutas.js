const { Router } = require('express');

const autenticacion = require(
    '../seguridad/autenticacion'
);

const permisos = require(
    '../seguridad/permisos'
);

const controlador = require(
    '../controladores/fichasClinicas.controlador'
);

const controladorMediciones = require(
    '../controladores/medicionesNutricionales.controlador'
);

const controladorPlanes = require(
    '../controladores/planesAlimenticios.controlador'
);

const enrutador = Router();

// Todas las operaciones clinicas requieren autenticacion.
enrutador.use(autenticacion.autenticar);

// Evitar almacenamiento en cache de datos clinicos.
enrutador.use((solicitud, respuesta, siguiente) => {
    respuesta.set('Cache-Control', 'no-store');
    siguiente();
});

// Rutas exclusivas del nutricionista.
const accesoNutricionista =
    permisos.permitirRoles('nutricionista');

enrutador.get(
    '/nutricionista/pacientes',
    accesoNutricionista,
    controlador.listarPacientesAsignados
);

enrutador.post(
    '/nutricionista/pacientes/:idPaciente',
    accesoNutricionista,
    controlador.crearFicha
);

enrutador.get(
    '/nutricionista',
    accesoNutricionista,
    controlador.listarFichasNutricionista
);

enrutador.post(
    '/nutricionista/:id/mediciones',
    accesoNutricionista,
    controladorMediciones.registrar
);

enrutador.get(
    '/nutricionista/:id/mediciones',
    accesoNutricionista,
    controladorMediciones.listarNutricionista
);

enrutador.get(
    '/nutricionista/:id',
    accesoNutricionista,
    controlador.buscarFichaNutricionista
);

enrutador.put(
    '/nutricionista/:id',
    accesoNutricionista,
    controlador.actualizarFicha
);

// Consultar y actualizar planes alimenticios.
enrutador.get(
    '/nutricionista/:id/plan',
    accesoNutricionista,
    controladorPlanes.consultarNutricionista
);

enrutador.put(
    '/nutricionista/:id/plan',
    accesoNutricionista,
    controladorPlanes.guardar
);

// Rutas exclusivas del paciente.
const accesoPaciente =
    permisos.permitirRoles('paciente');

enrutador.get(
    '/paciente',
    accesoPaciente,
    controlador.listarFichasPaciente
);

enrutador.get(
    '/paciente/:id/mediciones',
    accesoPaciente,
    controladorMediciones.listarPaciente
);

enrutador.get(
    '/paciente/:id',
    accesoPaciente,
    controlador.buscarFichaPaciente
);

// El paciente solo puede consultar su propio plan.
enrutador.get(
    '/paciente/:id/plan',
    accesoPaciente,
    controladorPlanes.consultarPaciente
);

module.exports = enrutador;

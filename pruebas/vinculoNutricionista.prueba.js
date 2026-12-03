const comprobar = require('node:assert/strict');

const repositorio = require(
    '../src/repositorios/nutricionistas.repositorio'
);

const servicio = require(
    '../src/servicios/nutricionistas.servicio'
);

const validaciones = require(
    '../src/validaciones/usuarios.validacion'
);

const permisos = require('../src/seguridad/permisos');

const originales = {
    buscarNutricionista: repositorio.buscarNutricionista,
    buscarUsuario: repositorio.buscarUsuario,
    guardarVinculo: repositorio.guardarVinculo
};

async function ejecutarPruebas() {
    let aprobadas = 0;

    try {
        repositorio.buscarNutricionista = async id => ({
            id,
            usuario_id: null
        });

        repositorio.buscarUsuario = async id => ({
            id,
            rol: 'nutricionista'
        });

        repositorio.guardarVinculo = async (id, usuario_id) => ({
            id,
            nombre: 'Nutricionista de prueba',
            usuario_id
        });

        const correcto = await servicio.vincularUsuario(1, 2);

        comprobar.equal(correcto.nutricionista.usuario_id, 2);
        console.log('Vinculacion correcta: APROBADO');
        aprobadas++;

        repositorio.buscarNutricionista = async () => null;

        const inexistente = await servicio.vincularUsuario(1, 2);

        comprobar.equal(inexistente.estado, 404);
        console.log('Nutricionista inexistente: APROBADO');
        aprobadas++;

        repositorio.buscarNutricionista = async id => ({
            id,
            usuario_id: null
        });

        repositorio.buscarUsuario = async () => null;

        const sinUsuario = await servicio.vincularUsuario(1, 2);

        comprobar.equal(sinUsuario.estado, 404);
        console.log('Usuario inexistente: APROBADO');
        aprobadas++;

        repositorio.buscarUsuario = async id => ({
            id,
            rol: 'paciente'
        });

        const rolIncorrecto = await servicio.vincularUsuario(1, 2);

        comprobar.equal(rolIncorrecto.estado, 409);
        console.log('Paciente rechazado: APROBADO');
        aprobadas++;

        repositorio.buscarUsuario = async id => ({
            id,
            rol: 'nutricionista'
        });

        repositorio.guardarVinculo = async () => null;

        const ocupado = await servicio.vincularUsuario(1, 2);

        comprobar.equal(ocupado.estado, 409);
        console.log('Vinculo ocupado: APROBADO');
        aprobadas++;

        repositorio.guardarVinculo = async () => {
            const error = new Error('Cuenta duplicada');
            error.code = '23505';
            throw error;
        };

        const duplicado = await servicio.vincularUsuario(1, 2);

        comprobar.equal(duplicado.estado, 409);
        console.log('Cuenta duplicada: APROBADO');
        aprobadas++;

        const datos = {
            nombre: 'Nutricionista',
            apellido: 'Prueba',
            correo: 'nutricionista.prueba@gmail.com',
            contrasena: 'ContrasenaFicticia2026Segura',
            rol: 'nutricionista'
        };

        comprobar.equal(
            validaciones.validarCreacionAdministrativa(datos),
            null
        );

        console.log('Rol nutricionista permitido al administrador: APROBADO');
        aprobadas++;

        comprobar.notEqual(
            validaciones.validarRegistro(datos),
            null
        );

        console.log('Registro publico sin asignacion de rol: APROBADO');
        aprobadas++;

        let estado = 200;
        let autorizado = false;

        const respuesta = {
            status(codigo) {
                estado = codigo;
                return this;
            },
            json() {}
        };

        permisos.permitirRoles('administrador')(
            { usuario: { rol: 'nutricionista' } },
            respuesta,
            () => { autorizado = true; }
        );

        comprobar.equal(estado, 403);
        comprobar.equal(autorizado, false);

        console.log('Nutricionista sin permisos administrativos: APROBADO');
        aprobadas++;

        console.log('---------------------------');
        console.log(`PRUEBAS APROBADAS: ${aprobadas} de 9`);

    } finally {
        Object.assign(repositorio, originales);
    }
}

ejecutarPruebas().catch(error => {
    console.error(error);
    process.exitCode = 1;
});
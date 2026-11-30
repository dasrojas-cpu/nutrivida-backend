const comprobar = require('node:assert/strict');

const repositorio = require(
    '../src/repositorios/nutricionistas.repositorio'
);

const servicio = require(
    '../src/servicios/nutricionistas.servicio'
);

const aplicacion = require('../src/aplicacion');

async function ejecutar() {
    const originales = {
        buscarPorCuenta: repositorio.buscarPorCuenta,
        listarAgendaPorCuenta: repositorio.listarAgendaPorCuenta
    };

    let servidor;

    try {
        let consultas = 0;

        repositorio.buscarPorCuenta = async id =>
            id === 7 ? { id: 3 } : null;

        repositorio.listarAgendaPorCuenta = async id => {
            comprobar.equal(id, 7);
            consultas++;

            return [{
                id: 21,
                paciente: 'Paciente Ficticio',
                servicio: 'Consulta nutricional',
                estado: 'confirmada'
            }];
        };

        // Prueba 1: consultar la agenda propia
        const agenda = await servicio.listarMisCitas(7);

        comprobar.equal(agenda.citas.length, 1);
        comprobar.equal(agenda.citas[0].id, 21);

        console.log('1. Agenda propia: APROBADO');

        // Prueba 2: cuenta no vinculada
        const sinVinculo = await servicio.listarMisCitas(8);

        comprobar.equal(sinVinculo.estado, 403);
        comprobar.equal(consultas, 1);

        console.log('2. Cuenta no vinculada: 403 APROBADO');

        // Prueba 3: agenda sin citas
        repositorio.listarAgendaPorCuenta = async () => [];

        const vacia = await servicio.listarMisCitas(7);

        comprobar.deepEqual(vacia.citas, []);

        console.log('3. Agenda vacia: APROBADO');

        // Prueba 4: endpoint protegido sin JWT
        servidor = await new Promise((resolver, rechazar) => {
            const instancia = aplicacion.listen(
                0,
                '127.0.0.1',
                () => resolver(instancia)
            );

            instancia.once('error', rechazar);
        });

        const puerto = servidor.address().port;

        const respuesta = await fetch(
            `http://127.0.0.1:${puerto}/api/v1/nutricionistas/mis-citas`
        );

        comprobar.equal(respuesta.status, 401);

        console.log('4. Acceso sin JWT: 401 APROBADO');

        console.log('-------------------------------');
        console.log('AGENDA: 4 DE 4 PRUEBAS APROBADAS');

    } finally {
        Object.assign(repositorio, originales);

        if (servidor) {
            await new Promise((resolver, rechazar) => {
                servidor.close(error =>
                    error ? rechazar(error) : resolver()
                );
            });
        }
    }
}

ejecutar().catch(error => {
    console.error(error);
    process.exitCode = 1;
});
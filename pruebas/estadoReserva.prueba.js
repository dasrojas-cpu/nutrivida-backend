const assert = require('node:assert/strict');

const validacion = require(
    '../src/validaciones/estadoReserva.validacion'
);

const repositorio = require(
    '../src/repositorios/estadoReserva.repositorio'
);

const servicio = require(
    '../src/servicios/estadoReserva.servicio'
);

async function ejecutar() {
    const originales = {
        actualizarEstado: repositorio.actualizarEstado,
        buscarReservaAsignada: repositorio.buscarReservaAsignada
    };

    let aprobadas = 0;

    function comprobar(nombre, operacion) {
        operacion();
        aprobadas++;
        console.log(`${aprobadas}. ${nombre}: APROBADO`);
    }

    try {
        comprobar('Confirmacion valida', () => {
            assert.equal(
                validacion.validarCambioEstado(
                    '12', { estado: 'confirmada' }
                ),
                null
            );
        });

        comprobar('Cancelacion valida', () => {
            assert.equal(
                validacion.validarCambioEstado(
                    '12', { estado: 'cancelada' }
                ),
                null
            );
        });

        comprobar('ID incorrecto rechazado', () => {
            assert.ok(
                validacion.validarCambioEstado(
                    '0', { estado: 'confirmada' }
                )
            );
        });

        comprobar('Estado no permitido rechazado', () => {
            assert.ok(
                validacion.validarCambioEstado(
                    '12', { estado: 'pendiente' }
                )
            );
        });

        comprobar('Campos adicionales rechazados', () => {
            assert.ok(
                validacion.validarCambioEstado(
                    '12', {
                        estado: 'cancelada',
                        usuario_id: 999
                    }
                )
            );
        });

        // Simular respuestas del repositorio sin tocar PostgreSQL.
        repositorio.actualizarEstado = async (
            idReserva, idUsuario, estado
        ) => {
            assert.equal(idReserva, 12);
            assert.equal(idUsuario, 7);
            assert.equal(estado, 'confirmada');

            return { id: 12, estado: 'confirmada' };
        };

        let resultado = await servicio.cambiarEstado(
            12, 7, 'confirmada'
        );

        comprobar('Actualizacion autorizada', () => {
            assert.equal(resultado.reserva.id, 12);
            assert.equal(resultado.reserva.estado, 'confirmada');
        });

        repositorio.actualizarEstado = async () => null;
        repositorio.buscarReservaAsignada = async () => null;

        resultado = await servicio.cambiarEstado(
            12, 7, 'cancelada'
        );

        comprobar('Reserva ajena rechazada', () => {
            assert.equal(resultado.estadoHttp, 404);
        });

        repositorio.buscarReservaAsignada = async () => ({
            id: 12,
            estado: 'cancelada'
        });

        resultado = await servicio.cambiarEstado(
            12, 7, 'confirmada'
        );

        comprobar('Transicion no permitida rechazada', () => {
            assert.equal(resultado.estadoHttp, 409);
        });

        console.log('--------------------------------');
        console.log(`${aprobadas} DE 8 PRUEBAS APROBADAS`);

    } finally {
        Object.assign(repositorio, originales);
    }
}

ejecutar().catch(error => {
    console.error(error);
    process.exitCode = 1;
});
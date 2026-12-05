const assert = require('node:assert/strict');
const { randomUUID } = require('node:crypto');

const aplicacion = require('../src/aplicacion');
const conexion = require('../src/configuracion/baseDatos');
const tokens = require('../src/seguridad/tokens');
const horarios = require('../src/servicios/horarios.servicio');

const identificador = randomUUID();
let aprobadas = 0;

// Obtener una fecha futura de lunes.
function obtenerFecha() {
    const hoy = horarios.obtenerFechaHoraActual().fecha;
    const fecha = new Date(hoy + 'T00:00:00Z');

    fecha.setUTCDate(fecha.getUTCDate() + 7);

    while (fecha.getUTCDay() !== 1) {
        fecha.setUTCDate(fecha.getUTCDate() + 1);
    }

    return fecha.toISOString().slice(0, 10);
}

// Preparar cuentas ficticias en el esquema temporal.
async function crearCuenta(rol, numero) {
    const correo = `eft.${numero}.${identificador}@gmail.com`;

    const resultado = await conexion.query(`
        INSERT INTO usuarios (
            nombre, apellido, correo, password_hash, rol_id
        )
        VALUES (
            'Prueba', 'EFT', $1, 'hash-solo-para-pruebas',
            (SELECT id FROM roles WHERE nombre = $2)
        )
        RETURNING id
    `, [correo, rol]);

    const id = resultado.rows[0].id;

    return {
        id,
        token: tokens.generarToken({ id })
    };
}

// Preparar profesionales ficticios.
async function crearNutricionista(cuenta, numero) {
    const resultado = await conexion.query(`
        INSERT INTO nutricionistas (nombre, usuario_id)
        VALUES ($1, $2)
        RETURNING id
    `, [`Profesional EFT ${numero} ${identificador}`, cuenta.id]);

    return resultado.rows[0].id;
}

function comprobar(nombre, condicion) {
    assert.ok(condicion, nombre);
    aprobadas++;
    console.log(`${aprobadas}. ${nombre}: APROBADO`);
}

async function ejecutarPruebas() {
    try {
        // No permitir operaciones fuera del esquema temporal.
        const resultado = await conexion.query(
            'SELECT current_schema() AS nombre'
        );

        const esquema = resultado.rows[0].nombre;

        assert.match(
            esquema,
            /^pruebas_[a-f0-9]{32}$/
        );

        console.log('Aislamiento de estados: APROBADO');

        const profesionalUno = await crearCuenta('nutricionista', 1);
        const profesionalDos = await crearCuenta('nutricionista', 2);
        const pacienteUno = await crearCuenta('paciente', 3);
        const pacienteDos = await crearCuenta('paciente', 4);

        const idNutricionista = await crearNutricionista(
            profesionalUno, 1
        );

        await crearNutricionista(profesionalDos, 2);

        const servidorUrl = 'http://127.0.0.1:' +
            servidor.address().port;

        async function solicitar(ruta, metodo, datos, token) {
            const encabezados = {
                'Content-Type': 'application/json'
            };

            if (token) {
                encabezados.Authorization = 'Bearer ' + token;
            }

            const respuesta = await fetch(servidorUrl + ruta, {
                method: metodo,
                headers: encabezados,
                body: datos === undefined
                    ? undefined
                    : JSON.stringify(datos)
            });

            return {
                codigo: respuesta.status,
                datos: await respuesta.json()
            };
        }

        const reserva = {
            codigo_servicio: 'CN001',
            nutricionista_id: idNutricionista,
            fecha_reserva: obtenerFecha(),
            hora_reserva: '10:00',
            motivo: 'Consulta nutricional inicial'
        };

        const creada = await solicitar(
            '/api/v1/reservas',
            'POST',
            reserva,
            pacienteUno.token
        );

        comprobar(
            'Reserva pendiente creada',
            creada.codigo === 201 &&
            creada.datos.reserva.estado === 'pendiente'
        );

        const idReserva = creada.datos.reserva.id;
        const ruta = `/api/v1/reservas/${idReserva}/estado`;

        const ocupada = await solicitar(
            '/api/v1/reservas',
            'POST',
            reserva,
            pacienteDos.token
        );

        comprobar('Horario ocupado rechazado', ocupada.codigo === 409);

        const sinToken = await solicitar(
            ruta, 'PATCH', { estado: 'confirmada' }
        );

        comprobar('Sin token rechazado', sinToken.codigo === 401);

        const paciente = await solicitar(
            ruta, 'PATCH',
            { estado: 'confirmada' },
            pacienteUno.token
        );

        comprobar('Paciente sin permisos', paciente.codigo === 403);

        const ajena = await solicitar(
            ruta, 'PATCH',
            { estado: 'confirmada' },
            profesionalDos.token
        );

        comprobar('Nutricionista ajeno rechazado', ajena.codigo === 404);

        const invalida = await solicitar(
            ruta, 'PATCH',
            { estado: 'pendiente' },
            profesionalUno.token
        );

        comprobar('Estado invalido rechazado', invalida.codigo === 400);

        const confirmada = await solicitar(
            ruta, 'PATCH',
            { estado: 'confirmada' },
            profesionalUno.token
        );

        comprobar(
            'Confirmacion correcta',
            confirmada.codigo === 200 &&
            confirmada.datos.reserva.estado === 'confirmada'
        );

        const cancelada = await solicitar(
            ruta, 'PATCH',
            { estado: 'cancelada' },
            profesionalUno.token
        );

        comprobar(
            'Cancelacion correcta',
            cancelada.codigo === 200 &&
            cancelada.datos.reserva.estado === 'cancelada'
        );

        const terminal = await solicitar(
            ruta, 'PATCH',
            { estado: 'confirmada' },
            profesionalUno.token
        );

        comprobar(
            'Reserva cancelada no se puede confirmar',
            terminal.codigo === 409
        );

        const nuevaReserva = await solicitar(
            '/api/v1/reservas',
            'POST',
            reserva,
            pacienteDos.token
        );

        comprobar(
            'Horario cancelado disponible nuevamente',
            nuevaReserva.codigo === 201
        );

        console.log('--------------------------------');
        console.log(`${aprobadas} DE 10 PRUEBAS REALES APROBADAS`);

    } catch (error) {
        console.error('Error en integracion:', error.message);
        process.exitCode = 1;

    } finally {
        servidor.close();
        await conexion.end();
    }
}

const servidor = aplicacion.listen(
    0,
    '127.0.0.1',
    ejecutarPruebas
);

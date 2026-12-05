// Prueba de las funciones del nutricionista en un esquema temporal.
// Ejecutar solamente mediante ejecutarIntegracionEft.js.
const comprobar = require('node:assert/strict');
const { randomUUID } = require('node:crypto');
const aplicacion = require('../src/aplicacion');
const conexion = require('../src/configuracion/baseDatos');

const esquema = (process.env.PGOPTIONS || '')
    .match(/^\-c search_path=(pruebas_[a-f0-9]{32})$/)?.[1];

async function ejecutar() {
    if (!esquema) {
        throw new Error('Se requiere un esquema temporal exclusivo para pruebas');
    }

    const ubicacion = await conexion.query('SELECT current_schema() AS esquema');
    comprobar.equal(ubicacion.rows[0].esquema, esquema);
    console.log('1. Aislamiento de PostgreSQL: APROBADO');

    const servidor = await new Promise((resolver, rechazar) => {
        const instancia = aplicacion.listen(0, '127.0.0.1', () => resolver(instancia));
        instancia.once('error', rechazar);
    });

    const direccion = `http://127.0.0.1:${servidor.address().port}`;
    const sufijo = randomUUID().replace(/-/g, '');
    const contrasena = 'NutrividaPrueba2026!Segura';

    async function enviar(ruta, metodo = 'GET', datos, token) {
        const encabezados = {};
        if (datos !== undefined) encabezados['Content-Type'] = 'application/json';
        if (token) encabezados.Authorization = `Bearer ${token}`;
        const respuesta = await fetch(direccion + ruta, {
            method: metodo,
            headers: encabezados,
            body: datos === undefined ? undefined : JSON.stringify(datos)
        });
        const contenido = await respuesta.text();
        let resultado = null;
        try { resultado = contenido ? JSON.parse(contenido) : null; }
        catch { resultado = contenido; }
        return { estado: respuesta.status, datos: resultado, encabezados: respuesta.headers };
    }

    function verificarEstado(respuesta, esperado, etiqueta) {
        comprobar.equal(
            respuesta.estado, esperado,
            `${etiqueta}: esperado ${esperado}, recibido ${respuesta.estado}; respuesta: ${JSON.stringify(respuesta.datos)}`
        );
    }

    function prepararCuenta(nombre) {
        return {
            nombre,
            apellido: 'Prueba',
            correo: `${nombre.toLowerCase()}.${sufijo}@gmail.com`,
            contrasena
        };
    }

    async function registrar(datos) {
        const respuesta = await enviar('/api/v1/auth/register', 'POST', datos);
        verificarEstado(respuesta, 201, 'Registro');
        return respuesta.datos.usuario;
    }

    async function iniciarSesion(datos, rol) {
        const respuesta = await enviar('/api/v1/auth/login', 'POST', {
            correo: datos.correo,
            contrasena: datos.contrasena
        });
        verificarEstado(respuesta, 200, 'Inicio de sesion');
        comprobar.equal(respuesta.datos.usuario.rol, rol);
        return respuesta.datos.accessToken;
    }

    try {
        const datosAdmin = prepararCuenta('Administrador');
        const datosPaciente = prepararCuenta('Paciente');
        const administrador = await registrar(datosAdmin);
        await registrar(datosPaciente);

        const promocion = await conexion.query(`
            UPDATE usuarios SET rol_id = (SELECT id FROM roles WHERE nombre = 'administrador')
            WHERE id = $1 RETURNING id
        `, [administrador.id]);
        comprobar.equal(promocion.rowCount, 1);
        const tokenAdmin = await iniciarSesion(datosAdmin, 'administrador');
        const tokenPaciente = await iniciarSesion(datosPaciente, 'paciente');
        console.log('2. Administrador y paciente de prueba: APROBADO');

        const cuentas = [];
        for (const nombre of ['NutricionistaA', 'NutricionistaB', 'NutricionistaC']) {
            const datos = { ...prepararCuenta(nombre), rol: 'nutricionista' };
            const creacion = await enviar('/api/v1/usuarios', 'POST', datos, tokenAdmin);
            verificarEstado(creacion, 201, 'Crear nutricionista');
            comprobar.equal(creacion.datos.usuario.rol, 'nutricionista');
            cuentas.push({
                id: creacion.datos.usuario.id,
                token: await iniciarSesion(datos, 'nutricionista')
            });
        }
        console.log('3. Creacion e inicio de sesion de tres nutricionistas: APROBADO');

        const resultadoProfesionales = await conexion.query(`
            SELECT id FROM nutricionistas WHERE activo = TRUE ORDER BY id LIMIT 3
        `);
        comprobar.equal(resultadoProfesionales.rowCount, 3);
        const profesionales = resultadoProfesionales.rows;
        const rutaVincular = id => `/api/v1/nutricionistas/${id}/usuario`;

        verificarEstado(await enviar(rutaVincular(profesionales[0].id), 'PUT', {
            usuario_id: cuentas[0].id
        }), 401, 'Vincular sin JWT');
        verificarEstado(await enviar(rutaVincular(profesionales[0].id), 'PUT', {
            usuario_id: cuentas[0].id
        }, tokenPaciente), 403, 'Vincular como paciente');
        console.log('4. Proteccion administrativa de vinculos: APROBADO');

        for (let i = 0; i < 2; i++) {
            const vinculacion = await enviar(rutaVincular(profesionales[i].id), 'PUT', {
                usuario_id: cuentas[i].id
            }, tokenAdmin);
            verificarEstado(vinculacion, 200, 'Vincular cuenta');
        }
        const guardados = await conexion.query(`
            SELECT id, usuario_id FROM nutricionistas
            WHERE id = ANY($1::int[]) ORDER BY id
        `, [profesionales.slice(0, 2).map(item => item.id)]);
        comprobar.equal(guardados.rowCount, 2);
        for (let i = 0; i < 2; i++) {
            comprobar.equal(guardados.rows[i].usuario_id, cuentas[i].id);
        }
        console.log('5. Vinculos persistidos en PostgreSQL: APROBADO');

        verificarEstado(await enviar(rutaVincular(profesionales[1].id), 'PUT', {
            usuario_id: cuentas[0].id
        }, tokenAdmin), 409, 'Cuenta duplicada');
        console.log('6. Vinculo duplicado rechazado: APROBADO');

        const catalogoPublico = await enviar('/api/v1/nutricionistas');
        verificarEstado(catalogoPublico, 200, 'Catalogo publico');
        comprobar.ok(Array.isArray(catalogoPublico.datos));
        comprobar.ok(catalogoPublico.datos.every(item => !('usuario_id' in item)));
        console.log('7. Catalogo publico sin identificadores de cuentas: APROBADO');

        // Proximo lunes, al menos ocho dias a futuro.
        const fecha = new Date();
        fecha.setUTCDate(fecha.getUTCDate() + 8);
        while (fecha.getUTCDay() !== 1) fecha.setUTCDate(fecha.getUTCDate() + 1);
        const fechaReserva = fecha.toISOString().slice(0, 10);
        const idsReserva = [];
        for (let i = 0; i < 2; i++) {
            const reserva = await enviar('/api/v1/reservas', 'POST', {
                codigo_servicio: 'CN001',
                nutricionista_id: profesionales[i].id,
                fecha_reserva: fechaReserva,
                hora_reserva: i === 0 ? '10:00' : '11:00',
                motivo: 'Consulta nutricional inicial'
            }, tokenPaciente);
            verificarEstado(reserva, 201, 'Crear reserva');
            idsReserva.push(reserva.datos.reserva.id);
        }
        console.log('8. Reservas guardadas en PostgreSQL: APROBADO');

        const rutaAgenda = '/api/v1/nutricionistas/mis-citas';
        verificarEstado(await enviar(rutaAgenda), 401, 'Agenda sin JWT');
        verificarEstado(await enviar(rutaAgenda, 'GET', undefined, tokenPaciente), 403, 'Agenda paciente');
        verificarEstado(await enviar(rutaAgenda, 'GET', undefined, tokenAdmin), 403, 'Agenda administrador');
        console.log('9. Autorizacion para consultar la agenda: APROBADO');

        for (let i = 0; i < 2; i++) {
            const agenda = await enviar(rutaAgenda, 'GET', undefined, cuentas[i].token);
            verificarEstado(agenda, 200, 'Agenda profesional');
            comprobar.ok(Array.isArray(agenda.datos));
            comprobar.ok(agenda.datos.some(cita => cita.id === idsReserva[i]));
            comprobar.ok(!agenda.datos.some(cita => cita.id === idsReserva[1 - i]));
            comprobar.equal(agenda.encabezados.get('cache-control'), 'no-store');
        }
        console.log('10. Cada nutricionista ve solo sus propias citas: APROBADO');

        verificarEstado(await enviar(rutaAgenda, 'GET', undefined, cuentas[2].token),
            403, 'Agenda nutricionista sin vinculo');
        console.log('11. Nutricionista sin vinculo rechazado: APROBADO');
        console.log('INTEGRACION NUTRICIONISTA: 11 DE 11 APROBADAS');
    } finally {
        await new Promise((resolver, rechazar) => {
            servidor.close(error => error ? rechazar(error) : resolver());
        });
    }
}

(async () => {
    try { await ejecutar(); }
    catch (error) {
        console.error('PRUEBA FALLIDA:', error.message);
        process.exitCode = 1;
    } finally {
        await conexion.end();
    }
})();

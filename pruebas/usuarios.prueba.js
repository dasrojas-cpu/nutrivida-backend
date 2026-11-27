
const aplicacion = require('../src/aplicacion');
const conexion = require('../src/configuracion/baseDatos');
const comprobar = require('node:assert/strict');
const { randomUUID } = require('node:crypto');

// Esta prueba solo se ejecuta en un esquema temporal
const aislamiento = process.env.PGOPTIONS || '';

if (!/search_path=pruebas_[a-f0-9]{32}/.test(aislamiento)) {
    console.error(
        'Ejecutar mediante npm run test:integracion'
    );
    process.exit(1);
}

const identificador = randomUUID()
    .replace(/-/g, '')
    .slice(0, 16);

const contrasena = 'NutrividaPrueba2026!Segura';

// Usuarios ficticios
const paciente = {
    nombre: 'Paciente',
    apellido: 'Prueba',
    correo: 'paciente.' + identificador + '@gmail.com',
    contrasena
};

const administrador = {
    nombre: 'Administrador',
    apellido: 'Prueba',
    correo: 'admin.' + identificador + '@gmail.com',
    contrasena
};

const usuarioNuevo = {
    nombre: 'Usuario',
    apellido: 'CRUD',
    correo: 'crud.' + identificador + '@gmail.com',
    contrasena,
    rol: 'paciente'
};

const usuarioReferencia = {
    nombre: 'Usuario',
    apellido: 'Referencia',
    correo: 'referencia.' + identificador + '@gmail.com',
    contrasena,
    rol: 'paciente'
};

const administradorNuevo = {
    nombre: 'Administrador',
    apellido: 'Nuevo',
    correo: 'admin.nuevo.' + identificador + '@gmail.com',
    contrasena,
    rol: 'administrador'
};

const servidor = aplicacion.listen(
    0,
    '127.0.0.1',
    async () => {
        const direccion = 'http://127.0.0.1:' +
            servidor.address().port;

        // Enviar solicitudes a la API
        async function enviarSolicitud(
            ruta,
            metodo,
            datos,
            token
        ) {
            const encabezados = {};

            if (datos !== undefined) {
                encabezados['Content-Type'] =
                    'application/json';
            }

            if (token) {
                encabezados.Authorization =
                    'Bearer ' + token;
            }

            const respuesta = await fetch(
                direccion + ruta,
                {
                    method: metodo,
                    headers: encabezados,
                    body: datos === undefined
                        ? undefined
                        : JSON.stringify(datos)
                }
            );

            const contenido = await respuesta.text();

            let respuestaDatos = null;

            if (contenido) {
                respuestaDatos = JSON.parse(contenido);
            }

            return {
                estado: respuesta.status,
                datos: respuestaDatos
            };
        }

        // Registrar un paciente mediante el registro público
        async function registrar(usuario) {
            const resultado = await enviarSolicitud(
                '/api/auth/register',
                'POST',
                usuario
            );

            comprobar.equal(resultado.estado, 201);

            return resultado.datos.usuario;
        }

        // Iniciar sesión y obtener token
        async function iniciarSesion(usuario, rol) {
            const resultado = await enviarSolicitud(
                '/api/auth/login',
                'POST',
                {
                    correo: usuario.correo,
                    contrasena: usuario.contrasena
                }
            );

            comprobar.equal(resultado.estado, 200);
            comprobar.equal(
                resultado.datos.usuario.rol,
                rol
            );

            return resultado.datos.accessToken;
        }

        // Comprobar que el rol se guardó en PostgreSQL
        async function comprobarRolBaseDatos(id, rolEsperado) {
            const resultado = await conexion.query(`
                SELECT r.nombre AS rol
                FROM usuarios u
                INNER JOIN roles r ON u.rol_id = r.id
                WHERE u.id = $1
            `, [id]);

            comprobar.equal(resultado.rowCount, 1);
            comprobar.equal(
                resultado.rows[0].rol,
                rolEsperado
            );
        }

        try {

            // Preparar paciente y administrador inicial
            await registrar(paciente);

            const cuentaAdmin = await registrar(
                administrador
            );

            // Preparar administrador de prueba
            // exclusivamente dentro del esquema temporal
            const cambioRol = await conexion.query(`
                UPDATE usuarios
                SET rol_id = (
                    SELECT id
                    FROM roles
                    WHERE nombre = 'administrador'
                )
                WHERE id = $1
                  AND correo = $2
                RETURNING id
            `, [
                cuentaAdmin.id,
                administrador.correo
            ]);

            comprobar.equal(cambioRol.rowCount, 1);

            const tokenPaciente = await iniciarSesion(
                paciente,
                'paciente'
            );

            const tokenAdmin = await iniciarSesion(
                administrador,
                'administrador'
            );

            console.log('Preparacion de usuarios: APROBADO');

            // Prueba 1: Registro público no permite asignar administrador
            const registroConRol = await enviarSolicitud(
                '/api/auth/register',
                'POST',
                {
                    nombre: 'Registro',
                    apellido: 'Invalido',
                    correo: 'publico.' + identificador + '@gmail.com',
                    contrasena,
                    rol: 'administrador'
                }
            );

            comprobar.equal(registroConRol.estado, 400);

            console.log(
                'Registro publico no permite elegir rol: 400 - APROBADO'
            );

            // Prueba 2: Acceso sin token
            const sinToken = await enviarSolicitud(
                '/api/usuarios',
                'GET'
            );

            comprobar.equal(sinToken.estado, 401);

            console.log('Sin token: 401 - APROBADO');

            // Prueba 3: Paciente sin permisos de consulta
            const pacienteSinPermiso = await enviarSolicitud(
                '/api/usuarios',
                'GET',
                undefined,
                tokenPaciente
            );

            comprobar.equal(pacienteSinPermiso.estado, 403);

            console.log(
                'Paciente sin permisos: 403 - APROBADO'
            );

            // Prueba 4: Paciente intenta crear usuarios
            const pacienteCrear = await enviarSolicitud(
                '/api/usuarios',
                'POST',
                usuarioNuevo,
                tokenPaciente
            );

            comprobar.equal(pacienteCrear.estado, 403);

            console.log(
                'Paciente no puede crear: 403 - APROBADO'
            );

            // Prueba 5: Rechazar un rol no permitido
            const usuarioRolInvalido = {
                ...usuarioNuevo,
                correo: 'invalido.' + identificador + '@gmail.com',
                rol: 'superadministrador'
            };

            const rolInvalido = await enviarSolicitud(
                '/api/usuarios',
                'POST',
                usuarioRolInvalido,
                tokenAdmin
            );

            comprobar.equal(rolInvalido.estado, 400);

            console.log(
                'Rol no permitido: 400 - APROBADO'
            );

            // Prueba 6: Crear paciente desde administración
            const creado = await enviarSolicitud(
                '/api/usuarios',
                'POST',
                usuarioNuevo,
                tokenAdmin
            );

            comprobar.equal(creado.estado, 201);

            comprobar.equal(
                creado.datos.usuario.rol,
                'paciente'
            );

            comprobar.equal(
                'password_hash' in creado.datos.usuario,
                false
            );

            comprobar.equal(
                'hash' in creado.datos.usuario,
                false
            );

            const idUsuario = creado.datos.usuario.id;

            await comprobarRolBaseDatos(
                idUsuario,
                'paciente'
            );

            console.log(
                'Crear paciente: 201 - APROBADO'
            );

            console.log(
                'Rol paciente guardado en PostgreSQL: APROBADO'
            );

            // Prueba 7: Crear administrador desde administración
            const creadoAdministrador = await enviarSolicitud(
                '/api/usuarios',
                'POST',
                administradorNuevo,
                tokenAdmin
            );

            comprobar.equal(
                creadoAdministrador.estado,
                201
            );

            comprobar.equal(
                creadoAdministrador.datos.usuario.rol,
                'administrador'
            );

            comprobar.equal(
                'password_hash' in creadoAdministrador.datos.usuario,
                false
            );

            comprobar.equal(
                'hash' in creadoAdministrador.datos.usuario,
                false
            );

            const idAdministrador =
                creadoAdministrador.datos.usuario.id;

            await comprobarRolBaseDatos(
                idAdministrador,
                'administrador'
            );

            console.log(
                'Crear administrador: 201 - APROBADO'
            );

            console.log(
                'Rol administrador guardado en PostgreSQL: APROBADO'
            );

            // Prueba 8: Iniciar sesión con el nuevo administrador
            const tokenNuevoAdministrador = await iniciarSesion(
                administradorNuevo,
                'administrador'
            );

            comprobar.ok(tokenNuevoAdministrador);

            console.log(
                'Inicio de sesion del nuevo administrador: APROBADO'
            );

            // Prueba 9: Correo duplicado
            const duplicado = await enviarSolicitud(
                '/api/usuarios',
                'POST',
                usuarioNuevo,
                tokenAdmin
            );

            comprobar.equal(duplicado.estado, 409);

            console.log(
                'Correo duplicado: 409 - APROBADO'
            );

            // Prueba 10: Crear segundo usuario de referencia
            const referencia = await enviarSolicitud(
                '/api/usuarios',
                'POST',
                usuarioReferencia,
                tokenAdmin
            );

            comprobar.equal(referencia.estado, 201);

            console.log(
                'Segundo usuario: 201 - APROBADO'
            );

            // Prueba 11: Listar usuarios
            const listado = await enviarSolicitud(
                '/api/usuarios',
                'GET',
                undefined,
                tokenAdmin
            );

            comprobar.equal(listado.estado, 200);

            comprobar.ok(
                listado.datos.usuarios.some(
                    usuario => usuario.id === idUsuario
                )
            );

            comprobar.ok(
                listado.datos.usuarios.some(
                    usuario => usuario.id === idAdministrador
                )
            );

            comprobar.equal(
                listado.datos.total,
                listado.datos.usuarios.length
            );

            console.log(
                'Listar usuarios: 200 - APROBADO'
            );

            // Prueba 12: Consultar usuario por ID
            const consulta = await enviarSolicitud(
                '/api/usuarios/' + idUsuario,
                'GET',
                undefined,
                tokenAdmin
            );

            comprobar.equal(consulta.estado, 200);

            comprobar.equal(
                consulta.datos.usuario.id,
                idUsuario
            );

            comprobar.equal(
                consulta.datos.usuario.rol,
                'paciente'
            );

            console.log(
                'Consultar usuario: 200 - APROBADO'
            );

            // Prueba 13: Identificador incorrecto
            const idInvalido = await enviarSolicitud(
                '/api/usuarios/invalido',
                'GET',
                undefined,
                tokenAdmin
            );

            comprobar.equal(idInvalido.estado, 400);

            console.log(
                'ID invalido: 400 - APROBADO'
            );

            // Prueba 14: Actualizar datos personales
            const datosActualizados = {
                nombre: 'Usuario Actualizado',
                apellido: 'CRUD Modificado',
                correo: 'actualizado.' +
                    identificador + '@hotmail.com'
            };

            const actualizacion = await enviarSolicitud(
                '/api/usuarios/' + idUsuario,
                'PUT',
                datosActualizados,
                tokenAdmin
            );

            comprobar.equal(actualizacion.estado, 200);

            comprobar.equal(
                actualizacion.datos.usuario.correo,
                datosActualizados.correo
            );

            console.log(
                'Actualizar usuario: 200 - APROBADO'
            );

            // Prueba 15: Impedir correo duplicado al actualizar
            const duplicadoActualizacion =
                await enviarSolicitud(
                    '/api/usuarios/' + idUsuario,
                    'PUT',
                    {
                        nombre: 'Usuario Actualizado',
                        apellido: 'CRUD Modificado',
                        correo: usuarioReferencia.correo
                    },
                    tokenAdmin
                );

            comprobar.equal(
                duplicadoActualizacion.estado,
                409
            );

            console.log(
                'Duplicado al actualizar: 409 - APROBADO'
            );

            // Prueba 16: Desactivar usuario
            const desactivacion = await enviarSolicitud(
                '/api/usuarios/' + idUsuario,
                'DELETE',
                undefined,
                tokenAdmin
            );

            comprobar.equal(desactivacion.estado, 204);

            console.log(
                'Desactivar usuario: 204 - APROBADO'
            );

            // Prueba 17: Comprobar que no se borro fisicamente
            const desactivado = await enviarSolicitud(
                '/api/usuarios/' + idUsuario,
                'GET',
                undefined,
                tokenAdmin
            );

            comprobar.equal(desactivado.estado, 200);

            comprobar.equal(
                desactivado.datos.usuario.activo,
                false
            );

            console.log(
                'Desactivacion logica: APROBADO'
            );

            console.log('------------------------------');
            console.log('Todas las pruebas aprobadas: 17 de 17');

        } catch (error) {

            console.error(
                'Error en la prueba:',
                error.message
            );

            process.exitCode = 1;

        } finally {

            await new Promise(resolve => {
                servidor.close(resolve);
            });

            await conexion.end();
        }
    }
);

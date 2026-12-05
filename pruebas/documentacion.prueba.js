const validador = require('@apidevtools/swagger-parser');
const comprobar = require('node:assert/strict');

async function comprobarDocumentacion() {

    const documento = await validador.validate(
        'src/documentacion/openapi.json'
    );

    console.log('Estructura OpenAPI: APROBADO');

    const metodos = ['get', 'post', 'put', 'patch', 'delete'];

    let operaciones = 0;

    for (const [ruta, contenido] of
        Object.entries(documento.paths)) {

        for (const metodo of Object.keys(contenido)) {

            if (metodos.includes(metodo)) {
                console.log(metodo.toUpperCase(), ruta);
                operaciones++;
            }
        }
    }

    comprobar.equal(operaciones, 21);

    console.log('Cantidad de operaciones: APROBADO');

    // Comprobar las cinco operaciones de usuarios
    const operacionesUsuarios = [
        ['post', '/api/v1/usuarios'],
        ['get', '/api/v1/usuarios'],
        ['get', '/api/v1/usuarios/{id}'],
        ['put', '/api/v1/usuarios/{id}'],
        ['delete', '/api/v1/usuarios/{id}']
    ];

    for (const [metodo, ruta] of operacionesUsuarios) {

        const operacion = documento.paths[ruta]?.[metodo];

        comprobar.ok(
            operacion,
            'Falta ' + metodo + ' ' + ruta
        );

        comprobar.ok(
            operacion.security?.some(
                seguridad =>
                    Array.isArray(seguridad.AutenticacionJWT)
            ),
            'Falta JWT en ' + metodo + ' ' + ruta
        );

        comprobar.ok(
            operacion.responses['401']
        );

        comprobar.ok(
            operacion.responses['403']
        );
    }

    console.log('CRUD de usuarios: APROBADO');
    console.log('Seguridad JWT y roles: APROBADO');

    // Comprobar el esquema de actualizacion
    const actualizacion =
        documento.components.schemas.ActualizacionUsuario;

    comprobar.ok(actualizacion);

    comprobar.deepEqual(
        actualizacion.required,
        ['nombre', 'apellido', 'correo', 'rol']
    );

    comprobar.equal(
        actualizacion.additionalProperties,
        false
    );

    console.log('Esquema de actualizacion: APROBADO');

    // Comprobar que Hotmail este documentado
    const registro =
        documento.paths['/api/v1/auth/register']?.post;

    comprobar.ok(registro);
    comprobar.ok(registro.description.includes('hotmail.com'));

    console.log('Dominio Hotmail documentado: APROBADO');

    // Comprobar documentacion de nutricionistas
    const nutricionistas =
        documento.paths['/api/v1/nutricionistas']?.get;

    comprobar.ok(nutricionistas);
    comprobar.ok(nutricionistas.responses['200']);
    comprobar.ok(nutricionistas.responses['500']);
    comprobar.deepEqual(nutricionistas.security, []);

    console.log('Endpoint nutricionistas: APROBADO');

    // Comprobar los endpoints del EFT.
    for (const [metodo, ruta] of [
        ['get', '/api/v1/nutricionistas/mis-citas'],
        ['put', '/api/v1/nutricionistas/{id}/usuario']
    ]) {
        const operacion = documento.paths[ruta]?.[metodo];

        comprobar.ok(operacion, 'Falta ' + metodo + ' ' + ruta);
        comprobar.ok(operacion.security?.some(
            item => Array.isArray(item.AutenticacionJWT)
        ));
        comprobar.ok(operacion.responses['401']);
        comprobar.ok(operacion.responses['403']);
    }

    comprobar.deepEqual(
        documento.components.schemas.CreacionUsuario
            .properties.rol.enum,
        ['paciente', 'administrador', 'nutricionista']
    );

    console.log('Endpoints y roles del EFT: APROBADO');



    console.log('------------------------------');
    console.log('Total de endpoints:', operaciones);
    console.log('Documentacion de API: APROBADO');
}

comprobarDocumentacion().catch(error => {
    console.error('Error:', error.message);
    process.exitCode = 1;
});

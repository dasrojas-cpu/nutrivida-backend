// Ejecutar pruebas EFT dentro de un esquema temporal de PostgreSQL.
// No modifica las tablas public existentes.
const archivos = require('node:fs');
const comprobar = require('node:assert/strict');
const { randomUUID, randomBytes } = require('node:crypto');
const { spawnSync } = require('node:child_process');
const destino = require('./destinoIntegracion');

let conexion;

const esquema = 'pruebas_' + randomUUID().replace(/-/g, '');
const scripts = [
    'schema.sql',
    'relaciones.sql',
    'duracion_reservas.sql',
    'eft_04_motivo_reserva.sql',
    'datos_iniciales.sql'
];

async function ejecutar() {
    let creado = false;
    let fallo = false;
    try {
        destino.verificarConfiguracionLocal();
        conexion = require('../src/configuracion/baseDatos');

        // Verificar que el proceso principal trabaja desde public.
        const actual = await conexion.query('SELECT current_schema() AS esquema');
        comprobar.equal(actual.rows[0].esquema, 'public');

        const archivoSchema = archivos.readFileSync('sql/schema.sql', 'utf8');
        comprobar.ok(archivoSchema.includes("'nutricionista'"),
            'El rol nutricionista falta en schema.sql');
        comprobar.ok(archivoSchema.includes('usuario_id'),
            'El vinculo de usuarios falta en schema.sql');

        const cliente = await conexion.connect();
        try {
            await destino.verificarServidorLocal(cliente);
            await cliente.query('BEGIN');
            await cliente.query(`CREATE SCHEMA ${esquema}`);
            await cliente.query(`SET LOCAL search_path TO ${esquema}`);
            for (const archivo of scripts) {
                const contenido = archivos.readFileSync('sql/' + archivo, 'utf8');
                await cliente.query(contenido);
            }
            await cliente.query('COMMIT');
            creado = true;
        } catch (error) {
            await cliente.query('ROLLBACK');
            throw error;
        } finally {
            cliente.release();
        }
        console.log('Esquema temporal creado:', esquema);

        // Cada consulta de la prueba utiliza el esquema temporal.
        const entorno = {
            ...process.env,
            PGOPTIONS: `-c search_path=${esquema}`,
            JWT_SECRETO: randomBytes(32).toString('hex')
        };
        const resultado = spawnSync(process.execPath,
            ['pruebas/nutricionistaIntegracion.prueba.js'], {
                env: entorno,
                stdio: 'inherit',
                timeout: 120000,
                cwd: process.cwd()
            });
        if (resultado.error || resultado.status !== 0) {
            throw new Error('La prueba del nutricionista no fue aprobada');
        }
        console.log('INTEGRACION EFT: APROBADA');
    } catch (error) {
        fallo = true;
        console.error('ERROR:', error.message);
    } finally {
        if (creado && /^pruebas_[a-f0-9]{32}$/.test(esquema)) {
            try {
                await destino.eliminarEsquemaTemporal(conexion, esquema);
                console.log('Esquema temporal eliminado.');
            } catch (error) {
                fallo = true;
                console.error('ERROR AL LIMPIAR EL ESQUEMA:', error.message);
            }
        }
        await conexion?.end();
        if (fallo) process.exitCode = 1;
    }
}

ejecutar();

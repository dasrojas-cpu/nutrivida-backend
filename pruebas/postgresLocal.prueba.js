const comprobar = require('node:assert/strict');
const { spawnSync } = require('node:child_process');
const { readFileSync } = require('node:fs');
const { join } = require('node:path');
const { runInNewContext } = require('node:vm');
const { test } = require('node:test');
const destino = require('./destinoIntegracion');

function obtenerOpciones(host, ssl) {
    const archivo = join(__dirname, '../src/configuracion/baseDatos.js');
    const modulos = {
        dotenv: { config() {} },
        pg: { Pool: function (opciones) { this.opciones = opciones; } },
        fs: { readFileSync: () => 'certificado simulado' },
        os: require('node:os'),
        path: require('node:path'),
        './direccionLocal': require('../src/configuracion/direccionLocal')
    };
    const modulo = { exports: {} };

    runInNewContext(readFileSync(archivo, 'utf8'), {
        module: modulo,
        process: { env: { DB_HOST: host, DB_SSL: ssl } },
        require: nombre => modulos[nombre]
    });
    return modulo.exports.opciones;
}

test('TLS de RDS se conserva con la configuracion actual', () => {
    const rds = obtenerOpciones('instancia.rds.amazonaws.com');
    comprobar.equal(rds.ssl.rejectUnauthorized, true);
    comprobar.equal(rds.ssl.ca, 'certificado simulado');

    const proxy = obtenerOpciones('instancia.proxy-ejemplo.rds.amazonaws.com');
    comprobar.equal(proxy.ssl.rejectUnauthorized, true);
    comprobar.equal(proxy.ssl.ca, undefined);
});

test('solo loopback admite desactivar TLS de forma explicita', () => {
    for (const host of ['localhost', '127.0.0.1', '::1']) {
        comprobar.equal(obtenerOpciones(host, 'false').ssl, false);
        comprobar.equal(obtenerOpciones(host).ssl.rejectUnauthorized, true);
    }

    for (const host of ['servidor.example', 'instancia.rds.amazonaws.com',
        'localhost.example', '127.0.0.2', undefined]) {
        comprobar.throws(
            () => obtenerOpciones(host, 'false'),
            { message: 'DB_SSL=false solo se permite con un DB_HOST local.' }
        );
    }
});

test('los tres ejecutores rechazan host y base incorrectos antes de abrir el pool', () => {
    for (const ejecutor of ['ejecutarIntegracion', 'ejecutarIntegracionEft',
        'ejecutarIntegracionEstados']) {
        for (const [host, base] of [
            ['127.0.0.1', 'postgres'],
            ['servidor.example', 'nutrivida_pruebas']
        ]) {
            const resultado = spawnSync(
                process.execPath,
                [join(__dirname, ejecutor + '.js')],
                {
                    env: { ...process.env, DB_HOST: host, DB_NAME: base },
                    encoding: 'utf8',
                    timeout: 5000
                }
            );
            comprobar.ifError(resultado.error);
            comprobar.equal(resultado.status, 1);
            comprobar.match(resultado.stderr, /requiere DB_HOST local/);
        }
    }
});

test('la verificacion PostgreSQL exige base exacta y direccion de loopback', async () => {
    for (const direccion of ['127.0.0.1', '::1']) {
        await destino.verificarServidorLocal({
            query: async () => ({ rows: [{ base: 'nutrivida_pruebas', direccion }] })
        });
    }

    for (const [base, direccion] of [
        ['postgres', '127.0.0.1'],
        ['nutrivida_pruebas', '192.0.2.10'],
        ['nutrivida_pruebas', null]
    ]) {
        await comprobar.rejects(
            destino.verificarServidorLocal({
                query: async () => ({ rows: [{ base, direccion }] })
            }),
            /PostgreSQL no confirma/
        );
    }
});

test('la limpieza comprueba el destino en la misma conexion antes del DROP', async () => {
    const entornoAnterior = { DB_HOST: process.env.DB_HOST, DB_NAME: process.env.DB_NAME };
    process.env.DB_HOST = '127.0.0.1';
    process.env.DB_NAME = 'nutrivida_pruebas';

    try {
        const esquema = 'pruebas_' + 'a'.repeat(32);
        for (const base of ['postgres', 'nutrivida_pruebas']) {
            const consultas = [];
            let liberado = false;
            const conexion = {
                connect: async () => ({
                    query: async sql => {
                        consultas.push(sql);
                        return { rows: [{ base, direccion: '127.0.0.1' }] };
                    },
                    release: () => { liberado = true; }
                })
            };
            const limpieza = destino.eliminarEsquemaTemporal(conexion, esquema);
            if (base === 'postgres') {
                await comprobar.rejects(limpieza, /PostgreSQL no confirma/);
                comprobar.equal(consultas.length, 1);
            } else {
                await limpieza;
                comprobar.equal(consultas.length, 2);
                comprobar.equal(consultas[1], `DROP SCHEMA ${esquema} CASCADE`);
            }
            comprobar.match(consultas[0], /^SELECT current_database/);
            comprobar.equal(liberado, true);
        }
    } finally {
        for (const [variable, valor] of Object.entries(entornoAnterior)) {
            if (valor === undefined) delete process.env[variable];
            else process.env[variable] = valor;
        }
    }
});

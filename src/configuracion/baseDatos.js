require('dotenv').config({ quiet: true });

const { Pool } = require('pg');
const archivos = require('fs');
const sistema = require('os');
const rutas = require('path');
const { esDireccionLocal } = require('./direccionLocal');

// Configurar la seguridad de la conexion
const seguridad = {
    rejectUnauthorized: true
};

const servidor = process.env.DB_HOST || '';
const desactivarSsl = process.env.DB_SSL?.trim().toLowerCase() === 'false';

if (desactivarSsl && !esDireccionLocal(servidor)) {
    throw new Error('DB_SSL=false solo se permite con un DB_HOST local.');
}

// Utilizar el certificado de AWS si corresponde
if (servidor.endsWith('.rds.amazonaws.com') &&
    !servidor.includes('.proxy-')) {
    seguridad.ca = archivos.readFileSync(
        rutas.join(
            sistema.homedir(),
            'certificados',
            'global-bundle.pem'
        ),
        'utf8'
    );
}

// Crear la conexion a PostgreSQL
const conexion = new Pool({
    host: process.env.DB_HOST,
    port: Number(process.env.DB_PORT || 5432),
    database: process.env.DB_NAME,
    user: process.env.DB_USER,
    password: process.env.DB_PASSWORD,
    ssl: desactivarSsl ? false : seguridad,
    connectionTimeoutMillis: 5000
});

module.exports = conexion;

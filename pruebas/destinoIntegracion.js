const { esDireccionLocal } = require('../src/configuracion/direccionLocal');

const basePruebas = 'nutrivida_pruebas';

function verificarConfiguracionLocal() {
    if (!esDireccionLocal(process.env.DB_HOST) ||
        process.env.DB_NAME !== basePruebas) {
        throw new Error(
            'La integracion requiere DB_HOST local y DB_NAME=nutrivida_pruebas.'
        );
    }
}

async function verificarServidorLocal(cliente) {
    const resultado = await cliente.query(
        'SELECT current_database() AS base, host(inet_server_addr()) AS direccion'
    );
    const destino = resultado.rows[0];

    if (destino?.base !== basePruebas ||
        !['127.0.0.1', '::1'].includes(destino.direccion)) {
        throw new Error('PostgreSQL no confirma el destino local de pruebas.');
    }
}

async function eliminarEsquemaTemporal(conexion, esquema) {
    if (!/^pruebas_[a-f0-9]{32}$/.test(esquema)) {
        throw new Error('El esquema no tiene un nombre temporal valido.');
    }

    verificarConfiguracionLocal();
    const cliente = await conexion.connect();
    try {
        await verificarServidorLocal(cliente);
        await cliente.query(`DROP SCHEMA ${esquema} CASCADE`);
    } finally {
        cliente.release();
    }
}

module.exports = {
    verificarConfiguracionLocal,
    verificarServidorLocal,
    eliminarEsquemaTemporal
};

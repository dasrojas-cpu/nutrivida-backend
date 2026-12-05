const comprobar = require('node:assert/strict');
const { test } = require('node:test');
const controlador = require('../src/controladores/servicios.controlador');
const repositorio = require('../src/repositorios/servicios.repositorio');

const casos = [
    {
        codigo: 'CN001',
        estado: 200,
        servicio: { codigo: 'CN001', nombre: 'Primera consulta nutricional' },
        consultas: ['CN001']
    },
    { codigo: 'CN999', estado: 404, servicio: null, consultas: ['CN999'] },
    { codigo: 'no-valido', estado: 400, servicio: null, consultas: [] }
];

for (const { codigo, estado, servicio, consultas } of casos) {
    test(`GET de servicio con ${codigo} responde ${estado}`, async contexto => {
        const buscarPorCodigo = contexto.mock.method(
            repositorio, 'buscarPorCodigo', async () => servicio
        );
        const respuesta = {
            status(codigoHttp) {
                this.codigoHttp = codigoHttp;
                return this;
            },
            json(cuerpo) {
                this.cuerpo = cuerpo;
            }
        };

        await controlador.buscar({ params: { codigo } }, respuesta);

        comprobar.equal(respuesta.codigoHttp, estado);
        comprobar.deepEqual(
            buscarPorCodigo.mock.calls.map(llamada => llamada.arguments[0]),
            consultas
        );
        if (servicio) {
            comprobar.equal(respuesta.cuerpo.codigo, servicio.codigo);
        }
    });
}

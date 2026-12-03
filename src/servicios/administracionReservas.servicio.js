const repositorio = require(
    '../repositorios/administracionReservas.repositorio'
);

// Preparar los resultados paginados y filtrados.
async function obtenerReservas(filtros) {
    const limite = 20;

    const resultado = await repositorio.listarReservas(
        filtros,
        limite
    );

    return {
        reservas: resultado.reservas,
        pagina: filtros.pagina,
        estadoFiltro: filtros.estado,
        pacienteFiltro: filtros.paciente,
        fechaFiltro: filtros.fecha,
        total: resultado.total,
        totalPaginas: Math.ceil(resultado.total / limite)
    };
}

module.exports = { obtenerReservas };

const repositorio = require(
    '../repositorios/reportesAdministrativos.repositorio'
);

// Obtener las estadisticas generales para administracion.
async function obtenerResumenAdministrativo() {
    const datos = await repositorio.obtenerResumenReservas();

    return {
        resumen: {
            totalReservas: Number(datos.total_reservas),
            pendientes: Number(datos.pendientes),
            confirmadas: Number(datos.confirmadas),
            canceladas: Number(datos.canceladas),
            proximasConfirmadas: Number(
                datos.proximas_confirmadas
            ),
            montoEstimadoConfirmadas: Number(
                datos.monto_estimado_confirmadas
            )
        }
    };
}

module.exports = {
    obtenerResumenAdministrativo
};
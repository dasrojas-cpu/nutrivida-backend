const conexion = require('../configuracion/baseDatos');

// Obtener indicadores generales de las reservas.
async function obtenerResumenReservas() {
    const resultado = await conexion.query(`
        SELECT
            COUNT(*)::integer AS total_reservas,

            COUNT(*) FILTER (
                WHERE LOWER(COALESCE(estado, '')) = 'pendiente'
            )::integer AS pendientes,

            COUNT(*) FILTER (
                WHERE LOWER(COALESCE(estado, '')) = 'confirmada'
            )::integer AS confirmadas,

            COUNT(*) FILTER (
                WHERE LOWER(COALESCE(estado, '')) = 'cancelada'
            )::integer AS canceladas,

            COUNT(*) FILTER (
                WHERE fecha_reserva + hora_reserva >= (CURRENT_TIMESTAMP AT TIME ZONE 'America/Santiago')
                AND LOWER(COALESCE(estado, '')) = 'confirmada'
            )::integer AS proximas_confirmadas,

            COALESCE(
                SUM(precio) FILTER (
                    WHERE LOWER(COALESCE(estado, '')) = 'confirmada'
                ),
                0
            )::bigint::text AS monto_estimado_confirmadas

        FROM reservas
    `);

    return resultado.rows[0];
}

module.exports = {
    obtenerResumenReservas
};
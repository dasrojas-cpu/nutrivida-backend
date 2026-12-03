const conexion = require('../configuracion/baseDatos');

// Consultar reservas con parametros seguros.
async function listarReservas(filtros, limite) {
    const desplazamiento = (filtros.pagina - 1) * limite;

    const parametros = [
        filtros.estado,
        filtros.paciente,
        filtros.fecha
    ];

    const condiciones = `
        (
            $1::text = 'todas'
            OR LOWER(COALESCE(r.estado, '')) = $1
        )
        AND (
            $2::text = ''
            OR POSITION(
                LOWER($2::text)
                IN LOWER(COALESCE(r.nombre_paciente, ''))
            ) > 0
        )
        AND (
            $3::date IS NULL
            OR r.fecha_reserva = $3::date
        )
    `;

    const resultado = await conexion.query(`
        SELECT
            r.id,
            r.nombre_paciente AS paciente,
            COALESCE(s.nombre, 'Servicio no disponible') AS servicio,
            COALESCE(n.nombre, 'Sin asignar') AS nutricionista,
            TO_CHAR(r.fecha_reserva, 'YYYY-MM-DD') AS fecha_reserva,
            LEFT(r.hora_reserva::text, 5) AS hora_reserva,
            r.duracion_minutos,
            r.precio,
            r.estado
        FROM reservas r
        LEFT JOIN servicios s ON s.codigo = r.codigo_servicio
        LEFT JOIN nutricionistas n ON n.id = r.nutricionista_id
        WHERE ${condiciones}
        ORDER BY r.fecha_reserva DESC, r.hora_reserva DESC, r.id DESC
        LIMIT $4 OFFSET $5
    `, [...parametros, limite, desplazamiento]);

    const conteo = await conexion.query(`
        SELECT COUNT(*)::integer AS total
        FROM reservas r
        WHERE ${condiciones}
    `, parametros);

    return {
        reservas: resultado.rows,
        total: conteo.rows[0].total
    };
}

module.exports = { listarReservas };

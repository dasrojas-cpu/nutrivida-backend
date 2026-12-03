const conexion = require('../configuracion/baseDatos');
const transacciones = require(
    '../configuracion/transacciones'
);

// Reprogramar una reserva propia mediante una transaccion.
async function reprogramarReserva(
    idReserva,
    idPaciente,
    fecha,
    hora
) {
    return transacciones.ejecutarTransaccion(async cliente => {

        // Identificar al profesional sin exponer reservas ajenas.
        const identificacion = await cliente.query(`
            SELECT nutricionista_id
            FROM reservas
            WHERE id = $1
              AND usuario_id = $2
        `, [idReserva, idPaciente]);

        if (!identificacion.rowCount) {
            return { error: 'no_encontrada' };
        }

        const idNutricionista =
            identificacion.rows[0].nutricionista_id;

        // Bloquear al profesional mientras se revisa su agenda.
        const profesional = await cliente.query(`
            SELECT id
            FROM nutricionistas
            WHERE id = $1
              AND activo = TRUE
            FOR UPDATE
        `, [idNutricionista]);

        if (!profesional.rowCount) {
            return { error: 'profesional_no_disponible' };
        }

        // Bloquear la reserva y comprobar su estado actual.
        const resultado = await cliente.query(`
            SELECT
                id,
                estado,
                duracion_minutos,
                TO_CHAR(fecha_reserva, 'YYYY-MM-DD')
                    AS fecha_reserva,
                LEFT(hora_reserva::text, 5)
                    AS hora_reserva
            FROM reservas
            WHERE id = $1
              AND usuario_id = $2
              AND nutricionista_id = $3
            FOR UPDATE
        `, [idReserva, idPaciente, idNutricionista]);

        if (!resultado.rowCount) {
            return { error: 'no_encontrada' };
        }

        const reserva = resultado.rows[0];

        if (!['pendiente', 'confirmada'].includes(
            String(reserva.estado).toLowerCase()
        )) {
            return { error: 'estado_invalido' };
        }

        if (
            reserva.fecha_reserva === fecha &&
            reserva.hora_reserva === hora
        ) {
            return { error: 'sin_cambios' };
        }

        const duracion = reserva.duracion_minutos;

        if (!Number.isInteger(duracion) || duracion <= 0) {
            return { error: 'duracion_invalida' };
        }

        // Evitar solapamientos con otras citas del profesional.
        const conflicto = await cliente.query(`
            SELECT id
            FROM reservas
            WHERE nutricionista_id = $1
              AND id <> $2
              AND LOWER(COALESCE(estado, '')) <> 'cancelada'
              AND (
                  (
                      fecha_reserva + hora_reserva <
                      ($3::date + $4::time)
                      + $5::integer * INTERVAL '1 minute'

                      AND

                      fecha_reserva + hora_reserva
                      + duracion_minutos * INTERVAL '1 minute'
                      > ($3::date + $4::time)
                  )
                  OR (
                      duracion_minutos IS NULL
                      AND fecha_reserva = $3::date
                  )
              )
            LIMIT 1
        `, [
            idNutricionista,
            idReserva,
            fecha,
            hora,
            duracion
        ]);

        if (conflicto.rowCount) {
            return { error: 'horario_ocupado' };
        }

        // Guardar el nuevo horario y solicitar confirmacion.
        const actualizacion = await cliente.query(`
            UPDATE reservas
            SET fecha_reserva = $3::date,
                hora_reserva = $4::time,
                estado = 'pendiente'
            WHERE id = $1
              AND usuario_id = $2
            RETURNING
                id,
                TO_CHAR(fecha_reserva, 'YYYY-MM-DD')
                    AS fecha_reserva,
                LEFT(hora_reserva::text, 5)
                    AS hora_reserva,
                estado
        `, [
            idReserva,
            idPaciente,
            fecha,
            hora
        ]);

        return {
            reserva: actualizacion.rows[0]
        };
    });
}

// Consultar la duracion de una reserva propia.
async function consultarDuracionReserva(idReserva, idPaciente) {
    const resultado = await conexion.query(`
        SELECT duracion_minutos
        FROM reservas
        WHERE id = $1 AND usuario_id = $2
    `, [idReserva, idPaciente]);

    return resultado.rows[0] || null;
}

module.exports = {
    reprogramarReserva,
    consultarDuracionReserva
};
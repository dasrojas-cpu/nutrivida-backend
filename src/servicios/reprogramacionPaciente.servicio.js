const repositorio = require(
    '../repositorios/reprogramacionPaciente.repositorio'
);

const horarios = require('./horarios.servicio');
const duracion = require('./duracion.servicio');

const errores = {
    no_encontrada: [404, 'Reserva no encontrada'],
    profesional_no_disponible: [409, 'Nutricionista no disponible'],
    estado_invalido: [409, 'La reserva no permite reprogramacion'],
    sin_cambios: [409, 'Selecciona un horario diferente'],
    duracion_invalida: [409, 'Duracion de reserva invalida'],
    horario_ocupado: [409, 'El nutricionista tiene otra cita en ese horario']
};

// Reprogramar una cita respetando las reglas del negocio.
async function reprogramarReserva(idReserva, idPaciente, datos) {
    const fecha = datos.fecha_reserva;
    const hora = datos.hora_reserva;

    const errorHorario = horarios.validarHorario(fecha, hora);

    if (errorHorario) {
        return { estadoHttp: 400, mensaje: errorHorario };
    }

    const actual = await repositorio.consultarDuracionReserva(
        idReserva,
        idPaciente
    );

    if (!actual) {
        return { estadoHttp: 404, mensaje: 'Reserva no encontrada' };
    }

    const minutos = actual.duracion_minutos;

    if (!Number.isInteger(minutos) || minutos <= 0 || minutos > 480) {
        return {
            estadoHttp: 409,
            mensaje: 'La reserva no tiene una duracion valida'
        };
    }

    if (!duracion.validarHoraTermino(fecha, hora, minutos)) {
        return {
            estadoHttp: 400,
            mensaje: 'La cita supera el horario de atencion'
        };
    }

    try {
        const resultado = await repositorio.reprogramarReserva(
            idReserva,
            idPaciente,
            fecha,
            hora
        );

        if (resultado.error) {
            const detalle = errores[resultado.error];

            if (!detalle) {
                throw new Error('Resultado de reprogramacion desconocido');
            }

            return {
                estadoHttp: detalle[0],
                mensaje: detalle[1]
            };
        }

        return { reserva: resultado.reserva };

    } catch (error) {
        if (
            error.code === '23505' &&
            error.constraint === 'idx_reserva_horario'
        ) {
            return {
                estadoHttp: 409,
                mensaje: 'El nutricionista tiene otra cita en ese horario'
            };
        }

        throw error;
    }
}

module.exports = { reprogramarReserva };

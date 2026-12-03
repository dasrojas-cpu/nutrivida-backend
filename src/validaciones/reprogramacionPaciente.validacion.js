// Validar la fecha y hora solicitadas por el paciente.
function validarReprogramacion(datos) {
    if (!datos || typeof datos !== 'object' || Array.isArray(datos)) {
        return 'Datos de reprogramacion invalidos';
    }

    const campos = ['fecha_reserva', 'hora_reserva'];

    if (
        Object.keys(datos).length !== 2 ||
        Object.keys(datos).some(campo => !campos.includes(campo))
    ) {
        return 'Campos de reprogramacion invalidos';
    }

    const fecha = datos.fecha_reserva;

    if (
        typeof fecha !== 'string' ||
        !/^[0-9]{4}-[0-9]{2}-[0-9]{2}$/.test(fecha) ||
        fecha.startsWith('0000')
    ) {
        return 'Fecha invalida';
    }

    const comprobada = new Date(fecha + 'T00:00:00Z');

    if (
        Number.isNaN(comprobada.getTime()) ||
        comprobada.toISOString().slice(0, 10) !== fecha
    ) {
        return 'Fecha invalida';
    }

    if (
        typeof datos.hora_reserva !== 'string' ||
        !/^([01][0-9]|2[0-3]):(00|30)$/.test(datos.hora_reserva)
    ) {
        return 'Hora invalida';
    }

    return null;
}

module.exports = { validarReprogramacion };

function validarCambioEstado(id, datos) {
    if (
        typeof id !== 'string' ||
        !/^[1-9][0-9]*$/.test(id) ||
        !Number.isSafeInteger(Number(id)) ||
        Number(id) > 2147483647
    ) {
        return 'Identificador de reserva invalido';
    }

    if (
        !datos ||
        typeof datos !== 'object' ||
        Array.isArray(datos) ||
        Object.keys(datos).length !== 1 ||
        !['confirmada', 'cancelada'].includes(datos.estado)
    ) {
        return 'Estado de reserva invalido';
    }

    return null;
}

module.exports = { validarCambioEstado };
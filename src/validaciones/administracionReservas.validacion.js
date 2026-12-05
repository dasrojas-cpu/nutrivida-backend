const estadosPermitidos = [
    'todas', 'pendiente', 'confirmada', 'cancelada'
];

// Comprobar una fecha real con formato YYYY-MM-DD.
function fechaValida(fecha) {
    if (fecha === '') return true;

    if (
        typeof fecha !== 'string' ||
        !/^[0-9]{4}-[0-9]{2}-[0-9]{2}$/.test(fecha)
    ) {
        return false;
    }

    const fechaComprobada = new Date(fecha + 'T00:00:00Z');

    return !Number.isNaN(fechaComprobada.getTime()) &&
        fechaComprobada.toISOString().slice(0, 10) === fecha;
}

// Validar todos los filtros administrativos.
function validarFiltros(consulta) {
    const paginaTexto = consulta.pagina ?? '1';
    const estado = consulta.estado ?? 'todas';
    const paciente = consulta.paciente ?? '';
    const fecha = consulta.fecha ?? '';

    if (
        typeof paginaTexto !== 'string' ||
        !/^[1-9][0-9]*$/.test(paginaTexto) ||
        Number(paginaTexto) > 10000
    ) {
        return { error: 'Numero de pagina invalido' };
    }

    if (
        typeof estado !== 'string' ||
        !estadosPermitidos.includes(estado)
    ) {
        return { error: 'Estado invalido' };
    }

    if (
        typeof paciente !== 'string' ||
        paciente.trim().length > 100
    ) {
        return { error: 'Nombre de paciente invalido' };
    }

    if (!fechaValida(fecha)) {
        return { error: 'Fecha de busqueda invalida' };
    }

    return {
        pagina: Number(paginaTexto),
        estado,
        paciente: paciente.trim(),
        fecha: fecha || null
    };
}

module.exports = { validarFiltros };

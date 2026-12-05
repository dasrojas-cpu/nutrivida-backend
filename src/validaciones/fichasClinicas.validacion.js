const camposPermitidos = [
    'antecedentes',
    'objetivos',
    'observaciones'
];

// Comprobar identificadores de PostgreSQL.
function validarIdentificador(valor) {
    return Number.isSafeInteger(valor) &&
        valor > 0 &&
        valor <= 2147483647;
}

// Validar los datos que ingresara el nutricionista.
function validarDatosFicha(datos) {
    if (
        !datos ||
        typeof datos !== 'object' ||
        Array.isArray(datos)
    ) {
        return 'Datos de ficha clinica invalidos';
    }

    const campos = Object.keys(datos);

    if (
        campos.length !== camposPermitidos.length ||
        campos.some(
            campo => !camposPermitidos.includes(campo)
        )
    ) {
        return 'Los campos de la ficha clinica son invalidos';
    }

    if (
        typeof datos.antecedentes !== 'string' ||
        datos.antecedentes.trim().length > 3000
    ) {
        return 'Antecedentes invalidos: maximo 3000 caracteres';
    }

    if (
        typeof datos.objetivos !== 'string' ||
        datos.objetivos.trim().length < 5 ||
        datos.objetivos.trim().length > 1000
    ) {
        return 'Los objetivos deben tener entre 5 y 1000 caracteres';
    }

    if (
        typeof datos.observaciones !== 'string' ||
        datos.observaciones.trim().length > 3000
    ) {
        return 'Observaciones invalidas: maximo 3000 caracteres';
    }

    return null;
}

// Eliminar espacios innecesarios antes de almacenar.
function prepararDatosFicha(datos) {
    return {
        antecedentes: datos.antecedentes.trim(),
        objetivos: datos.objetivos.trim(),
        observaciones: datos.observaciones.trim()
    };
}

module.exports = {
    validarIdentificador,
    validarDatosFicha,
    prepararDatosFicha
};

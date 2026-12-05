const {
    validarIdentificador
} = require('./fichasClinicas.validacion');

// Comprobar una fecha real con formato YYYY-MM-DD.
function validarFecha(fecha) {
    if (
        typeof fecha !== 'string' ||
        !/^\d{4}-\d{2}-\d{2}$/.test(fecha)
    ) {
        return false;
    }

    const fechaConvertida = new Date(
        `${fecha}T00:00:00.000Z`
    );

    return !Number.isNaN(fechaConvertida.getTime()) &&
        fechaConvertida.toISOString().slice(0, 10) === fecha;
}

// Comprobar que una medida corresponde
// a un numero valido con hasta dos decimales.
function validarMedida(valor, maximo) {
    return typeof valor === 'number' &&
        Number.isFinite(valor) &&
        valor > 0 &&
        valor <= maximo &&
        Math.abs(
            valor * 100 - Math.round(valor * 100)
        ) < 0.000001;
}

// Validar los datos de una medicion nutricional.
function validarDatosMedicion(datos) {
    if (
        !datos ||
        typeof datos !== 'object' ||
        Array.isArray(datos)
    ) {
        return 'Datos de medicion invalidos';
    }

    const camposPermitidos = [
        'fecha_medicion',
        'peso_kg',
        'talla_cm',
        'cintura_cm',
        'observaciones'
    ];

    const campos = Object.keys(datos);

    if (
        campos.length !== camposPermitidos.length ||
        campos.some(
            campo => !camposPermitidos.includes(campo)
        )
    ) {
        return 'Los campos de la medicion son invalidos';
    }

    if (!validarFecha(datos.fecha_medicion)) {
        return 'Fecha de medicion invalida';
    }

    if (!validarMedida(datos.peso_kg, 500)) {
        return 'Peso invalido';
    }

    if (!validarMedida(datos.talla_cm, 250)) {
        return 'Talla invalida';
    }

    if (!validarMedida(datos.cintura_cm, 300)) {
        return 'Medida de cintura invalida';
    }

    if (
        typeof datos.observaciones !== 'string' ||
        datos.observaciones.trim().length > 1000
    ) {
        return 'Observaciones invalidas';
    }

    return null;
}

// Preparar los valores antes de guardarlos.
function prepararDatosMedicion(datos) {
    return {
        fecha_medicion: datos.fecha_medicion,
        peso_kg: datos.peso_kg,
        talla_cm: datos.talla_cm,
        cintura_cm: datos.cintura_cm,
        observaciones: datos.observaciones.trim()
    };
}

module.exports = {
    validarIdentificador,
    validarFecha,
    validarDatosMedicion,
    prepararDatosMedicion
};
const { validarIdentificador } = require(
    './fichasClinicas.validacion'
);

const camposPermitidos = [
    'titulo',
    'objetivo',
    'desayuno',
    'almuerzo',
    'cena',
    'colaciones',
    'recomendaciones'
];

// Validar los datos del plan alimenticio.
function validarDatosPlan(datos) {
    if (!datos || typeof datos !== 'object' || Array.isArray(datos)) {
        return 'Datos del plan alimenticio invalidos';
    }

    const campos = Object.keys(datos);

    if (
        campos.length !== camposPermitidos.length ||
        campos.some(campo => !camposPermitidos.includes(campo))
    ) {
        return 'Los campos del plan son invalidos';
    }

    for (const campo of camposPermitidos) {
        if (typeof datos[campo] !== 'string') {
            return `El campo ${campo} debe ser texto`;
        }
    }

    if (
        datos.titulo.trim().length < 5 ||
        datos.titulo.trim().length > 120
    ) {
        return 'El titulo debe tener entre 5 y 120 caracteres';
    }

    if (
        datos.objetivo.trim().length < 5 ||
        datos.objetivo.trim().length > 1000
    ) {
        return 'El objetivo debe tener entre 5 y 1000 caracteres';
    }

    for (const campo of [
        'desayuno',
        'almuerzo',
        'cena',
        'colaciones',
        'recomendaciones'
    ]) {
        if (datos[campo].trim().length > 3000) {
            return `El campo ${campo} supera 3000 caracteres`;
        }
    }

    return null;
}

// Preparar los datos para almacenarlos.
function prepararDatosPlan(datos) {
    return Object.fromEntries(
        camposPermitidos.map(campo => [
            campo,
            datos[campo].trim()
        ])
    );
}

module.exports = {
    validarIdentificador,
    validarDatosPlan,
    prepararDatosPlan
};
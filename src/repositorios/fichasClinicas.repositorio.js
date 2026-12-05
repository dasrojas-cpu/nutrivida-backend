const conexion = require('../configuracion/baseDatos');

// Consultar pacientes con citas confirmadas del nutricionista.
async function listarPacientesAsignados(idUsuario) {
    const resultado = await conexion.query(`
        SELECT DISTINCT
            u.id,
            u.nombre,
            u.apellido
        FROM reservas r
        INNER JOIN usuarios u
            ON u.id = r.usuario_id
        INNER JOIN roles rol
            ON rol.id = u.rol_id
        INNER JOIN nutricionistas n
            ON n.id = r.nutricionista_id
        WHERE n.usuario_id = $1
          AND n.activo = TRUE
          AND u.activo = TRUE
          AND rol.nombre = 'paciente'
          AND LOWER(r.estado) = 'confirmada'
        ORDER BY u.nombre, u.apellido, u.id
    `, [idUsuario]);

    return resultado.rows;
}

// Crear una ficha solamente para un paciente asignado.
async function crearFicha(idUsuario, idPaciente, datos) {
    const resultado = await conexion.query(`
        INSERT INTO fichas_clinicas (
            paciente_id,
            nutricionista_id,
            antecedentes,
            objetivos,
            observaciones
        )
        SELECT
            u.id,
            n.id,
            $3,
            $4,
            $5
        FROM usuarios u
        INNER JOIN roles rol
            ON rol.id = u.rol_id
        CROSS JOIN nutricionistas n
        WHERE u.id = $2
          AND u.activo = TRUE
          AND rol.nombre = 'paciente'
          AND n.usuario_id = $1
          AND n.activo = TRUE
          AND EXISTS (
              SELECT 1
              FROM reservas r
              WHERE r.usuario_id = u.id
                AND r.nutricionista_id = n.id
                AND LOWER(r.estado) = 'confirmada'
          )
        RETURNING *
    `, [
        idUsuario,
        idPaciente,
        datos.antecedentes,
        datos.objetivos,
        datos.observaciones
    ]);

    return resultado.rows[0] || null;
}

// Listar fichas pertenecientes al nutricionista.
async function listarFichasNutricionista(idUsuario) {
    const resultado = await conexion.query(`
        SELECT
            f.id,
            f.paciente_id,
            u.nombre AS nombre_paciente,
            u.apellido AS apellido_paciente,
            f.antecedentes,
            f.objetivos,
            f.observaciones,
            f.fecha_creacion,
            f.fecha_actualizacion
        FROM fichas_clinicas f
        INNER JOIN nutricionistas n
            ON n.id = f.nutricionista_id
        INNER JOIN usuarios u
            ON u.id = f.paciente_id
        WHERE n.usuario_id = $1
          AND n.activo = TRUE
        ORDER BY f.fecha_actualizacion DESC, f.id DESC
    `, [idUsuario]);

    return resultado.rows;
}

// Consultar una ficha del nutricionista autenticado.
async function buscarFichaNutricionista(idUsuario, idFicha) {
    const resultado = await conexion.query(`
        SELECT f.*
        FROM fichas_clinicas f
        INNER JOIN nutricionistas n
            ON n.id = f.nutricionista_id
        WHERE f.id = $2
          AND n.usuario_id = $1
          AND n.activo = TRUE
    `, [idUsuario, idFicha]);

    return resultado.rows[0] || null;
}

// Actualizar una ficha del profesional autenticado.
async function actualizarFicha(idUsuario, idFicha, datos) {
    const resultado = await conexion.query(`
        UPDATE fichas_clinicas f
        SET antecedentes = $3,
            objetivos = $4,
            observaciones = $5,
            fecha_actualizacion = NOW()
        FROM nutricionistas n
        WHERE f.id = $2
          AND n.id = f.nutricionista_id
          AND n.usuario_id = $1
          AND n.activo = TRUE
        RETURNING f.*
    `, [
        idUsuario,
        idFicha,
        datos.antecedentes,
        datos.objetivos,
        datos.observaciones
    ]);

    return resultado.rows[0] || null;
}

// Mostrar al paciente solamente sus fichas.
async function listarFichasPaciente(idPaciente) {
    const resultado = await conexion.query(`
        SELECT
            f.id,
            f.paciente_id,
            n.nombre AS nutricionista,
            f.antecedentes,
            f.objetivos,
            f.observaciones,
            f.fecha_creacion,
            f.fecha_actualizacion
        FROM fichas_clinicas f
        INNER JOIN nutricionistas n
            ON n.id = f.nutricionista_id
        WHERE f.paciente_id = $1
        ORDER BY f.fecha_actualizacion DESC, f.id DESC
    `, [idPaciente]);

    return resultado.rows;
}

// Buscar una ficha perteneciente al paciente.
async function buscarFichaPaciente(idPaciente, idFicha) {
    const resultado = await conexion.query(`
        SELECT
            f.id,
            f.paciente_id,
            n.nombre AS nutricionista,
            f.antecedentes,
            f.objetivos,
            f.observaciones,
            f.fecha_creacion,
            f.fecha_actualizacion
        FROM fichas_clinicas f
        INNER JOIN nutricionistas n
            ON n.id = f.nutricionista_id
        WHERE f.id = $2
          AND f.paciente_id = $1
    `, [idPaciente, idFicha]);

    return resultado.rows[0] || null;
}

module.exports = {
    listarPacientesAsignados,
    crearFicha,
    listarFichasNutricionista,
    buscarFichaNutricionista,
    actualizarFicha,
    listarFichasPaciente,
    buscarFichaPaciente
};
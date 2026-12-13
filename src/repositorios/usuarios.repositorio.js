
const conexion = require('../configuracion/baseDatos');

// Crear una cuenta con el rol seleccionado
async function crearUsuario(usuario) {
    const resultado = await conexion.query(`
        WITH usuario_insertado AS (
            INSERT INTO usuarios (
                nombre,
                apellido,
                correo,
                password_hash,
                rol_id
            )
            VALUES (
                $1, $2, $3, $4,
                (SELECT id FROM roles WHERE nombre = $5)
            )
            ON CONFLICT (correo) DO NOTHING
            RETURNING id, nombre, apellido,
                      correo, activo, rol_id
        )
        SELECT u.id, u.nombre, u.apellido,
               u.correo, u.activo,
               r.nombre AS rol
        FROM usuario_insertado u
        INNER JOIN roles r ON u.rol_id = r.id
    `, [
        usuario.nombre,
        usuario.apellido,
        usuario.correo,
        usuario.hash,
        usuario.rol
    ]);

    return resultado.rows[0] || null;
}

// Buscar un usuario por correo
async function buscarPorCorreo(correo) {
    const resultado = await conexion.query(`
        SELECT u.id, u.nombre, u.apellido,
               u.correo, u.password_hash AS hash,
               u.activo, r.nombre AS rol
        FROM usuarios u
        INNER JOIN roles r ON u.rol_id = r.id
        WHERE u.correo = $1
    `, [correo]);

    return resultado.rows[0] || null;
}

// Buscar un usuario por identificador
async function buscarPorId(id) {
    const resultado = await conexion.query(`
        SELECT u.id, u.nombre, u.apellido,
               u.correo, u.activo,
               r.nombre AS rol
        FROM usuarios u
        INNER JOIN roles r ON u.rol_id = r.id
        WHERE u.id = $1
    `, [id]);

    return resultado.rows[0] || null;
}

// Listar todos los usuarios
async function listarUsuarios() {
    const resultado = await conexion.query(`
        SELECT u.id, u.nombre, u.apellido,
               u.correo, u.activo,
               r.nombre AS rol
        FROM usuarios u
        INNER JOIN roles r ON u.rol_id = r.id
        ORDER BY u.id ASC
    `);

    return resultado.rows;
}

// Actualizar datos personales y rol del usuario
async function actualizarUsuario(id, usuario) {
    try {
        const resultado = await conexion.query(`
            WITH usuario_actualizado AS (
                UPDATE usuarios
                SET nombre = $2,
                    apellido = $3,
                    correo = $4,
                    rol_id = (
                        SELECT id
                        FROM roles
                        WHERE nombre = $5
                    )
                WHERE id = $1
                  AND EXISTS (
                      SELECT 1
                      FROM roles
                      WHERE nombre = $5
                  )
                RETURNING id, nombre, apellido,
                          correo, activo, rol_id
            )
            SELECT u.id, u.nombre, u.apellido,
                   u.correo, u.activo,
                   r.nombre AS rol
            FROM usuario_actualizado u
            INNER JOIN roles r ON u.rol_id = r.id
        `, [
            id,
            usuario.nombre,
            usuario.apellido,
            usuario.correo,
            usuario.rol
        ]);

        return resultado.rows[0] || null;

    } catch (error) {
        if (error.code === '23505') {
            return { error: 'duplicado' };
        }

        throw error;
    }
}

// Activar o desactivar una cuenta sin eliminar sus datos
async function cambiarEstadoUsuario(id, activo) {
    const resultado = await conexion.query(`
        UPDATE usuarios
        SET activo = $2
        WHERE id = $1
        RETURNING id, nombre, apellido, correo, activo, rol_id
    `, [id, activo]);

    if (!resultado.rows[0]) {
        return null;
    }

    const usuario = resultado.rows[0];

    const rol = await conexion.query(
        'SELECT nombre FROM roles WHERE id = $1',
        [usuario.rol_id]
    );

    return {
        ...usuario,
        rol: rol.rows[0]?.nombre
    };
}

// Desactivar un usuario sin eliminar sus datos
async function desactivarUsuario(id) {
    const resultado = await conexion.query(`
        UPDATE usuarios
        SET activo = FALSE
        WHERE id = $1
          AND activo = TRUE
        RETURNING id
    `, [id]);

    return resultado.rows[0] || null;
}

module.exports = {
    crearUsuario,
    buscarPorCorreo,
    buscarPorId,
    listarUsuarios,
    actualizarUsuario,
    desactivarUsuario,
    cambiarEstadoUsuario
};

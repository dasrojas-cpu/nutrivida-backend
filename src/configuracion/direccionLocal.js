function esDireccionLocal(direccion) {
    return ['localhost', '127.0.0.1', '::1'].includes(
        direccion?.toLowerCase()
    );
}

module.exports = { esDireccionLocal };

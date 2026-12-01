function EstadoCarga({ cargando, error, onReintentar }) {
    if (cargando) {
        return (
            <p className="text-center p-4" role="status">
                Cargando...
            </p>
        );
    }

    if (!error) {
        return null;
    }

    return (
        <div className="alert alert-danger" role="alert">
            {error}
            {onReintentar && (
                <button
                    type="button"
                    className="btn btn-sm btn-outline-danger ms-3"
                    onClick={onReintentar}
                >
                    Reintentar
                </button>
            )}
        </div>
    );
}

export default EstadoCarga;

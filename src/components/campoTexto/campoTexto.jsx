import "./campoTexto.css";

function CampoTexto({
    id,
    etiqueta,
    tipo = "text",
    valor,
    error,
    tocado,
    onChange,
    onBlur,
    ayuda,
    maxLength,
    autoComplete,
    placeholder
}) {
    const mostrarError = Boolean(tocado && error);
    const mostrarValido = Boolean(tocado && !error && valor);

    return (
        <div className="mb-3 campoTexto">
            <label htmlFor={id} className="form-label">
                {etiqueta}
                {ayuda && <span className="textoAyuda">{ayuda}</span>}
            </label>

            <input
                id={id}
                name={id}
                type={tipo}
                className={`form-control ${mostrarError ? "is-invalid" : ""} ${
                    mostrarValido ? "is-valid" : ""
                }`}
                value={valor}
                onChange={(evento) => onChange(id, evento.target.value)}
                onBlur={() => onBlur(id)}
                maxLength={maxLength}
                autoComplete={autoComplete}
                placeholder={placeholder}
            />

            {mostrarError && <div className="invalid-feedback">{error}</div>}
        </div>
    );
}

export default CampoTexto;

import { useState } from "react";
import { formatearPrecio, validarEntero } from "../../utilidades/validaciones";
import "./filaAdmin.css";

function FilaAdmin({ producto, onCambiarPrecio, onEliminar, onEditar }) {
    const [precio, setPrecio] = useState(String(producto.precio));

    const error = validarEntero(precio, "el precio", 1);
    const sinCambios = Number(precio) === producto.precio;

    function guardar(evento) {
        evento.preventDefault();

        if (error || sinCambios) {
            return;
        }
        onCambiarPrecio(producto.codigo, Number(precio));
    }

    return (
        <tr className="filaAdmin">
            <td>
                <img src={producto.imagen} className="imgAdmin" alt={producto.nombre} />
            </td>
            <td>{producto.codigo}</td>
            <td>
                {producto.nombre}
                <span className="textoAyuda">{producto.formato}</span>
            </td>
            <td>{producto.stock}</td>
            <td>
                <form className="d-flex gap-2 align-items-start" onSubmit={guardar} noValidate>
                    <div>
                        <input
                            type="number"
                            min="1"
                            className={`form-control precioAdmin ${error ? "is-invalid" : ""}`}
                            value={precio}
                            aria-label={`Precio de ${producto.nombre}`}
                            onChange={(evento) => setPrecio(evento.target.value)}
                        />
                        {error && <div className="invalid-feedback">{error}</div>}
                        {!error && !sinCambios && (
                            <span className="textoAyuda">
                                Antes {formatearPrecio(producto.precio)}
                            </span>
                        )}
                    </div>
                    <button
                        type="submit"
                        className="btn btn-sm botonVerde"
                        disabled={Boolean(error) || sinCambios}
                    >
                        Guardar
                    </button>
                </form>
            </td>
            <td className="text-nowrap">
                <button
                    type="button"
                    className="btn btn-sm btn-outline-secondary me-2"
                    onClick={() => onEditar(producto)}
                >
                    Editar
                </button>
                <button
                    type="button"
                    className="btn btn-sm btn-outline-danger"
                    onClick={() => onEliminar(producto)}
                >
                    Eliminar
                </button>
            </td>
        </tr>
    );
}

export default FilaAdmin;

import { formatearPrecio } from "../../utilidades/validaciones";
import "./filaCarrito.css";

function FilaCarrito({ linea, onCambiarCantidad, onEliminar }) {
    const subtotal = linea.precio * linea.cantidad;

    function manejarCambio(evento) {
        const valor = evento.target.value;

        if (valor === "") {
            return;
        }
        onCambiarCantidad(linea.codigo, valor);
    }

    return (
        <tr className="filaCarrito">
            <td>
                <img src={linea.imagen} className="imgCarrito" alt={linea.nombre} />
                <span className="ms-2">{linea.nombre}</span>
            </td>

            <td>{formatearPrecio(linea.precio)}</td>

            <td>
                <input
                    type="number"
                    className="form-control cantidadCarrito"
                    min="1"
                    max={linea.stock}
                    value={linea.cantidad}
                    aria-label={`Cantidad de ${linea.nombre}`}
                    onChange={manejarCambio}
                />
            </td>

            <td>{formatearPrecio(subtotal)}</td>

            <td>
                <button
                    type="button"
                    className="btn botonQuitar"
                    onClick={() => onEliminar(linea.codigo)}
                >
                    Quitar
                </button>
            </td>
        </tr>
    );
}

export default FilaCarrito;

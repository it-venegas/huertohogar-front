import { Link } from "react-router-dom";
import EstadoCarga from "../../components/estadoCarga/estadoCarga";
import { formatearPrecio } from "../../utilidades/validaciones";
import { formatearFecha } from "../../utilidades/fechas";
import { useDetalleBoleta } from "./useDetalleBoleta";
import "./detalleBoleta.css";

function DetalleBoleta() {
    const { boleta, cargando, error } = useDetalleBoleta();

    return (
        <main className="container">
            <h2 className="txtDetalleBoleta mt-5 mb-3">Detalle de la orden</h2>

            <EstadoCarga cargando={cargando} error={error} />

            {boleta && (
                <section className="sctDetalleBoleta mb-3">
                    <h4>Orden numero {boleta.id}</h4>
                    <p>
                        {formatearFecha(boleta.fecha)} - {boleta.cliente} ({boleta.correo})
                    </p>

                    <div className="table-responsive">
                        <table className="table">
                            <thead>
                                <tr>
                                    <th>Codigo</th>
                                    <th>Producto</th>
                                    <th>Precio</th>
                                    <th>Cantidad</th>
                                    <th>Subtotal</th>
                                </tr>
                            </thead>
                            <tbody>
                                {boleta.detalles.map((linea) => (
                                    <tr key={linea.codigo}>
                                        <td>{linea.codigo}</td>
                                        <td>{linea.nombre}</td>
                                        <td>{formatearPrecio(linea.precioUnitario)}</td>
                                        <td>{linea.cantidad}</td>
                                        <td>{formatearPrecio(linea.subtotal)}</td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>

                    <div className="totalesBoleta">
                        <p>Subtotal: {formatearPrecio(boleta.subtotal)}</p>
                        <p>Envio: {boleta.envio === 0 ? "gratis" : formatearPrecio(boleta.envio)}</p>
                        <p className="fw-bold">Total: {formatearPrecio(boleta.total)}</p>
                    </div>
                </section>
            )}

            <Link to="/boletas">Volver a las ordenes</Link>
        </main>
    );
}

export default DetalleBoleta;

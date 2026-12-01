import { Link } from "react-router-dom";
import EstadoCarga from "../../components/estadoCarga/estadoCarga";
import { formatearPrecio } from "../../utilidades/validaciones";
import { formatearFecha } from "../../utilidades/fechas";
import { useBoletas } from "./useBoletas";
import "./boletas.css";

function Boletas() {
    const { boletas, cargando, error, recargar } = useBoletas();

    return (
        <main className="container">
            <h2 className="txtBoletas mt-5 mb-3">Ordenes</h2>

            <EstadoCarga cargando={cargando} error={error} onReintentar={recargar} />

            {!cargando && !error && (
                <section className="sctBoletas mb-5">
                    {boletas.length === 0 ? (
                        <p className="mb-0">Todavia no hay ordenes.</p>
                    ) : (
                        <div className="table-responsive">
                            <table className="table">
                                <thead>
                                    <tr>
                                        <th>Numero</th>
                                        <th>Fecha</th>
                                        <th>Cliente</th>
                                        <th>Total</th>
                                        <th></th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {boletas.map((boleta) => (
                                        <tr key={boleta.id}>
                                            <td>{boleta.id}</td>
                                            <td>{formatearFecha(boleta.fecha)}</td>
                                            <td>
                                                {boleta.cliente}
                                                <span className="textoAyuda">{boleta.correo}</span>
                                            </td>
                                            <td>{formatearPrecio(boleta.total)}</td>
                                            <td>
                                                <Link
                                                    to={`/boletas/${boleta.id}`}
                                                    aria-label={`Ver detalle de la orden ${boleta.id}`}
                                                >
                                                    Ver detalle
                                                </Link>
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    )}
                </section>
            )}
        </main>
    );
}

export default Boletas;

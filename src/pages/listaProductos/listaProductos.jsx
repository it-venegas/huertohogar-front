import { Link } from "react-router-dom";
import EstadoCarga from "../../components/estadoCarga/estadoCarga";
import { formatearPrecio } from "../../utilidades/validaciones";
import { useListaProductos } from "./useListaProductos";
import "./listaProductos.css";

function ListaProductos() {
    const { productos, cargando, error, recargar } = useListaProductos();

    return (
        <main className="container">
            <h2 className="txtListaProductos mt-5 mb-3">Productos</h2>

            <EstadoCarga cargando={cargando} error={error} onReintentar={recargar} />

            {!cargando && !error && (
                <section className="sctListaProductos mb-5">
                    <div className="table-responsive">
                        <table className="table">
                            <thead>
                                <tr>
                                    <th>Codigo</th>
                                    <th>Producto</th>
                                    <th>Stock</th>
                                    <th>Precio</th>
                                    <th></th>
                                </tr>
                            </thead>
                            <tbody>
                                {productos.map((producto) => (
                                    <tr key={producto.id}>
                                        <td>{producto.codigo}</td>
                                        <td>{producto.nombre}</td>
                                        <td>{producto.stock}</td>
                                        <td>{formatearPrecio(producto.precio)}</td>
                                        <td>
                                            <Link
                                                to={`/panel/productos/${producto.id}`}
                                                aria-label={`Ver detalle de ${producto.nombre}`}
                                            >
                                                Ver detalle
                                            </Link>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                    {productos.length === 0 && <p>No hay productos.</p>}
                </section>
            )}
        </main>
    );
}

export default ListaProductos;

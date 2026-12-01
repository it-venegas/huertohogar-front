import { Link } from "react-router-dom";
import EstadoCarga from "../../components/estadoCarga/estadoCarga";
import { CATEGORIAS } from "../../datos/productos";
import { formatearPrecio } from "../../utilidades/validaciones";
import { useDetalleProducto } from "./useDetalleProducto";
import "./detalleProducto.css";

function DetalleProducto() {
    const { producto, cargando, error } = useDetalleProducto();
    const categoria = CATEGORIAS.find((c) => c.valor === producto?.categoria);

    return (
        <main className="container">
            <h2 className="txtDetalleProducto mt-5 mb-3">Detalle del producto</h2>

            <EstadoCarga cargando={cargando} error={error} />

            {producto && (
                <section className="sctDetalleProducto mb-3">
                    <div className="row">
                        <div className="col-md-4">
                            <img src={producto.imagen} alt={producto.nombre} className="imgDetalle" />
                        </div>
                        <div className="col-md-8">
                            <h4>{producto.nombre}</h4>
                            <dl className="row">
                                <dt className="col-sm-3">Codigo</dt>
                                <dd className="col-sm-9">{producto.codigo}</dd>
                                <dt className="col-sm-3">Categoria</dt>
                                <dd className="col-sm-9">{categoria?.nombre ?? producto.categoria}</dd>
                                <dt className="col-sm-3">Formato</dt>
                                <dd className="col-sm-9">{producto.formato}</dd>
                                <dt className="col-sm-3">Precio</dt>
                                <dd className="col-sm-9">{formatearPrecio(producto.precio)}</dd>
                                <dt className="col-sm-3">Stock</dt>
                                <dd className="col-sm-9">{producto.stock}</dd>
                            </dl>
                        </div>
                    </div>
                </section>
            )}

            <Link to="/panel/productos">Volver a la lista</Link>
        </main>
    );
}

export default DetalleProducto;

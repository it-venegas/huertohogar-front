import CampoTexto from "../../components/campoTexto/campoTexto";
import FilaAdmin from "../../components/filaAdmin/filaAdmin";
import EstadoCarga from "../../components/estadoCarga/estadoCarga";
import { useAdmin, CATEGORIAS_PRODUCTO } from "./useAdmin";
import "./admin.css";

function Admin() {
    const {
        valores,
        errores,
        tocados,
        manejarCambio,
        manejarBlur,
        productos,
        cargando,
        error,
        recargar,
        aviso,
        guardando,
        editando,
        editar,
        cancelarEdicion,
        enviar,
        eliminar,
        actualizarPrecio
    } = useAdmin();

    function propsCampo(id) {
        return {
            id,
            valor: valores[id],
            error: errores[id],
            tocado: tocados[id],
            onChange: manejarCambio,
            onBlur: manejarBlur
        };
    }

    return (
        <main className="container">
            <h2 className="txtAdmin mt-5 mb-3">Panel de administracion</h2>

            {aviso && (
                <div className={`alert alert-${aviso.tipo}`} role="status">
                    {aviso.texto}
                </div>
            )}

            <section className="sctAdmin mb-5">
                <h4 className="mb-3">{editando ? "Editar producto" : "Agregar producto"}</h4>

                <form onSubmit={enviar} noValidate>
                    <div className="row">
                        <div className="col-md-4">
                            <CampoTexto
                                {...propsCampo("codigo")}
                                etiqueta="Codigo"
                                ayuda="Letras y numeros, por ejemplo FR004"
                                maxLength={10}
                            />
                        </div>
                        <div className="col-md-8">
                            <CampoTexto {...propsCampo("nombre")} etiqueta="Nombre" maxLength={50} />
                        </div>
                    </div>

                    <div className="row">
                        <div className="col-md-4">
                            <div className="mb-3">
                                <label htmlFor="categoria" className="form-label">
                                    Categoria
                                </label>
                                <select
                                    id="categoria"
                                    className="form-select"
                                    value={valores.categoria}
                                    onChange={(evento) =>
                                        manejarCambio("categoria", evento.target.value)
                                    }
                                >
                                    {CATEGORIAS_PRODUCTO.map((item) => (
                                        <option key={item.valor} value={item.valor}>
                                            {item.nombre}
                                        </option>
                                    ))}
                                </select>
                            </div>
                        </div>
                        <div className="col-md-8">
                            <CampoTexto
                                {...propsCampo("formato")}
                                etiqueta="Formato"
                                ayuda="Por ejemplo: kilo, unidad, malla de 2 kilos"
                                maxLength={30}
                            />
                        </div>
                    </div>

                    <div className="row">
                        <div className="col-md-4">
                            <CampoTexto
                                {...propsCampo("precio")}
                                etiqueta="Precio"
                                tipo="number"
                                ayuda="En pesos, sin puntos"
                            />
                        </div>
                        <div className="col-md-4">
                            <CampoTexto {...propsCampo("stock")} etiqueta="Stock" tipo="number" />
                        </div>
                        <div className="col-md-4">
                            <CampoTexto
                                {...propsCampo("imagen")}
                                etiqueta="Imagen (opcional)"
                                ayuda="Ruta o enlace. Si queda vacio se usa el logo"
                                placeholder="/img/producto.jpg"
                            />
                        </div>
                    </div>

                    <button type="submit" className="btn botonVerde" disabled={guardando}>
                        {editando ? "Guardar cambios" : "Agregar producto"}
                    </button>

                    {editando && (
                        <button
                            type="button"
                            className="btn btn-outline-secondary ms-2"
                            onClick={cancelarEdicion}
                        >
                            Cancelar
                        </button>
                    )}
                </form>
            </section>

            <section className="sctAdmin mb-5">
                <h4 className="mb-3">Productos del catalogo ({productos.length})</h4>

                <EstadoCarga cargando={cargando} error={error} onReintentar={recargar} />

                <div className="table-responsive">
                    <table className="table">
                        <thead>
                            <tr>
                                <th></th>
                                <th>Codigo</th>
                                <th>Producto</th>
                                <th>Stock</th>
                                <th>Precio</th>
                                <th></th>
                            </tr>
                        </thead>
                        <tbody>
                            {productos.length === 0 ? (
                                <tr>
                                    <td colSpan="6" className="text-center p-4">
                                        El catalogo esta vacio.
                                    </td>
                                </tr>
                            ) : (
                                productos.map((producto) => (
                                    <FilaAdmin
                                        key={`${producto.codigo}-${producto.precio}`}
                                        producto={producto}
                                        onCambiarPrecio={actualizarPrecio}
                                        onEliminar={eliminar}
                                        onEditar={editar}
                                    />
                                ))
                            )}
                        </tbody>
                    </table>
                </div>
            </section>
        </main>
    );
}

export default Admin;

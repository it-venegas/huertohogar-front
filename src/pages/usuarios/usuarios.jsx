import CampoTexto from "../../components/campoTexto/campoTexto";
import EstadoCarga from "../../components/estadoCarga/estadoCarga";
import { NOMBRE_ROL } from "../../auth/roles";
import { useUsuarios } from "./useUsuarios";
import "./usuarios.css";

function Usuarios() {
    const {
        valores,
        errores,
        tocados,
        manejarCambio,
        manejarBlur,
        usuarios,
        actual,
        cargando,
        error,
        recargar,
        aviso,
        guardando,
        editando,
        editar,
        cancelarEdicion,
        enviar,
        eliminar
    } = useUsuarios();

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
            <h2 className="txtUsuarios mt-5 mb-3">Usuarios</h2>

            {aviso && (
                <div className={`alert alert-${aviso.tipo}`} role="status">
                    {aviso.texto}
                </div>
            )}

            <section className="sctUsuarios mb-4">
                <h4 className="mb-3">{editando ? "Editar usuario" : "Agregar usuario"}</h4>

                <form onSubmit={enviar} noValidate>
                    <div className="row">
                        <div className="col-md-6">
                            <CampoTexto {...propsCampo("nombre")} etiqueta="Nombre completo" maxLength={151} />
                        </div>
                        <div className="col-md-6">
                            <CampoTexto
                                {...propsCampo("correo")}
                                etiqueta="Correo"
                                tipo="email"
                                maxLength={100}
                                autoComplete="off"
                            />
                        </div>
                    </div>

                    <div className="row">
                        <div className="col-md-6">
                            <CampoTexto
                                {...propsCampo("contrasena")}
                                etiqueta="Contrasena"
                                tipo="password"
                                ayuda={
                                    editando
                                        ? "Dejala vacia para no cambiarla"
                                        : "Entre 4 y 10 caracteres"
                                }
                                maxLength={10}
                                autoComplete="new-password"
                            />
                        </div>
                        <div className="col-md-6">
                            <div className="mb-3">
                                <label htmlFor="rol" className="form-label">
                                    Rol
                                </label>
                                <select
                                    id="rol"
                                    className="form-select"
                                    value={valores.rol}
                                    onChange={(evento) => manejarCambio("rol", evento.target.value)}
                                >
                                    {Object.entries(NOMBRE_ROL).map(([valor, nombre]) => (
                                        <option key={valor} value={valor}>
                                            {nombre}
                                        </option>
                                    ))}
                                </select>
                            </div>
                        </div>
                    </div>

                    <button type="submit" className="btn botonVerde" disabled={guardando}>
                        {editando ? "Guardar cambios" : "Agregar usuario"}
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

            <EstadoCarga cargando={cargando} error={error} onReintentar={recargar} />

            {!cargando && !error && (
                <section className="sctUsuarios mb-5">
                    <div className="table-responsive">
                        <table className="table">
                            <thead>
                                <tr>
                                    <th>Nombre</th>
                                    <th>Correo</th>
                                    <th>Rol</th>
                                    <th></th>
                                </tr>
                            </thead>
                            <tbody>
                                {usuarios.map((usuario) => (
                                    <tr key={usuario.id}>
                                        <td>{usuario.nombre}</td>
                                        <td>{usuario.correo}</td>
                                        <td>{NOMBRE_ROL[usuario.rol]}</td>
                                        <td className="text-nowrap">
                                            <button
                                                type="button"
                                                className="btn btn-sm btn-outline-secondary me-2"
                                                aria-label={`Editar a ${usuario.nombre}`}
                                                onClick={() => editar(usuario)}
                                            >
                                                Editar
                                            </button>
                                            {usuario.correo !== actual?.correo && (
                                                <button
                                                    type="button"
                                                    className="btn btn-sm btn-outline-danger"
                                                    aria-label={`Eliminar a ${usuario.nombre}`}
                                                    onClick={() => eliminar(usuario)}
                                                >
                                                    Eliminar
                                                </button>
                                            )}
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                </section>
            )}
        </main>
    );
}

export default Usuarios;

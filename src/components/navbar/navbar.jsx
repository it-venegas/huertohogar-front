import { useState } from "react";
import { NavLink, Link } from "react-router-dom";
import { useCarritoContexto } from "../../contexto/CarritoContext";
import { useSesion } from "../../auth/SesionContext";
import { ROLES } from "../../auth/roles";
import "./navbar.css";

const TIENDA = [
    { ruta: "/", texto: "Home" },
    { ruta: "/catalogo", texto: "Catalogo" },
    { ruta: "/carrito", texto: "Carrito" }
];

const VISITANTE = [
    { ruta: "/login", texto: "Login" },
    { ruta: "/registro", texto: "Registrate" }
];

const CONSULTA = [
    { ruta: "/panel/productos", texto: "Productos" },
    { ruta: "/boletas", texto: "Ordenes" }
];

const GESTION = [
    { ruta: "/admin", texto: "Admin" },
    ...CONSULTA,
    { ruta: "/usuarios", texto: "Usuarios" }
];

function enlacesPara(usuario) {
    if (!usuario) {
        return [...TIENDA, ...VISITANTE];
    }
    if (usuario.rol === ROLES.ADMIN) {
        return [...TIENDA, ...GESTION];
    }
    if (usuario.rol === ROLES.VENDEDOR) {
        return CONSULTA;
    }
    return TIENDA;
}

function Navbar() {
    const [abierto, setAbierto] = useState(false);
    const { totales } = useCarritoContexto();
    const { usuario, cerrarSesion } = useSesion();

    const enlaces = enlacesPara(usuario);

    function cerrarMenu() {
        setAbierto(false);
    }

    return (
        <header>
            <nav className="navbar navbar-expand-lg barraNav">
                <div className="container-fluid">
                    <Link
                        className="navbar-brand d-flex align-items-center gap-2"
                        to="/"
                        onClick={cerrarMenu}
                    >
                        <img src="/img/logo.png" alt="Logo de Huerto Hogar" height="60" />
                        Huerto Hogar
                    </Link>

                    <button
                        className="navbar-toggler"
                        type="button"
                        aria-expanded={abierto}
                        aria-label="Abrir el menu"
                        onClick={() => setAbierto((valor) => !valor)}
                    >
                        <span className="navbar-toggler-icon"></span>
                    </button>

                    <div className={`collapse navbar-collapse ${abierto ? "show" : ""}`}>
                        <div className="navbar-nav">
                            {enlaces.map((enlace) => (
                                <NavLink
                                    key={enlace.ruta}
                                    to={enlace.ruta}
                                    end={enlace.ruta === "/"}
                                    className={({ isActive }) =>
                                        `nav-link ${isActive ? "active" : ""}`
                                    }
                                    onClick={cerrarMenu}
                                >
                                    {enlace.texto}
                                    {enlace.ruta === "/carrito" && totales.cantidadTotal > 0 && (
                                        <span className="contadorCarrito badge bg-success ms-1">
                                            {totales.cantidadTotal}
                                        </span>
                                    )}
                                </NavLink>
                            ))}
                        </div>

                        {usuario && (
                            <div className="ms-lg-auto d-flex align-items-center gap-2 datosSesion">
                                <span className="nombreUsuario">{usuario.nombre}</span>
                                <button
                                    type="button"
                                    className="btn btn-sm btn-outline-success"
                                    onClick={() => {
                                        cerrarSesion();
                                        cerrarMenu();
                                    }}
                                >
                                    Cerrar sesion
                                </button>
                            </div>
                        )}
                    </div>
                </div>
            </nav>
        </header>
    );
}

export default Navbar;

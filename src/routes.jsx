import { Routes, Route, Navigate } from "react-router-dom";

import RutaProtegida from "./components/rutaProtegida/rutaProtegida";
import Inicio from "./pages/inicio/Inicio";
import Catalogo from "./pages/catalogo/catalogo";
import Carrito from "./pages/carrito/carrito";
import Login from "./pages/login/login";
import Registro from "./pages/registro/registro";
import Admin from "./pages/admin/admin";
import ListaProductos from "./pages/listaProductos/listaProductos";
import DetalleProducto from "./pages/detalleProducto/detalleProducto";
import Boletas from "./pages/boletas/boletas";
import DetalleBoleta from "./pages/detalleBoleta/detalleBoleta";
import Usuarios from "./pages/usuarios/usuarios";
import { ROLES } from "./auth/roles";

const PERSONAL = [ROLES.ADMIN, ROLES.VENDEDOR];
const SOLO_ADMIN = [ROLES.ADMIN];

function proteger(roles, vista) {
    return <RutaProtegida roles={roles}>{vista}</RutaProtegida>;
}

function Rutas({ rol }) {
    const rutasDeConsulta = [
        ["/panel/productos", <ListaProductos />],
        ["/panel/productos/:id", <DetalleProducto />],
        ["/boletas", <Boletas />],
        ["/boletas/:id", <DetalleBoleta />]
    ].map(([ruta, vista]) => (
        <Route key={ruta} path={ruta} element={proteger(PERSONAL, vista)} />
    ));

    if (rol === ROLES.VENDEDOR) {
        return (
            <Routes>
                {rutasDeConsulta}
                <Route path="*" element={<Navigate to="/panel/productos" replace />} />
            </Routes>
        );
    }

    return (
        <Routes>
            <Route path="/" element={<Inicio />} />
            <Route path="/catalogo" element={<Catalogo />} />
            <Route path="/carrito" element={<Carrito />} />
            <Route path="/login" element={<Login />} />
            <Route path="/registro" element={<Registro />} />
            {rutasDeConsulta}
            <Route path="/admin" element={proteger(SOLO_ADMIN, <Admin />)} />
            <Route path="/usuarios" element={proteger(SOLO_ADMIN, <Usuarios />)} />

            <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
    );
}

export default Rutas;

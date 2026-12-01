import { useEffect } from "react";

import Navbar from "./components/navbar/navbar";
import EstadoCarga from "./components/estadoCarga/estadoCarga";
import Rutas from "./routes";
import { useSesion } from "./auth/SesionContext";
import { useProductos } from "./contexto/ProductosContext";
import { useCarritoContexto } from "./contexto/CarritoContext";

function App() {
    const { usuario, cargando } = useSesion();
    const { productos, cargado } = useProductos();
    const { sincronizarCon } = useCarritoContexto();

    useEffect(() => {
        if (cargado) {
            sincronizarCon(productos);
        }
    }, [productos, cargado]);

    if (cargando) {
        return <EstadoCarga cargando />;
    }

    return (
        <>
            <Navbar />
            <Rutas rol={usuario?.rol} />
        </>
    );
}

export default App;

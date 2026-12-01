import { useMemo, useState } from "react";
import { useCarritoContexto } from "../../contexto/CarritoContext";
import { useProductos } from "../../contexto/ProductosContext";

export function useCatalogo() {
    const { agregar } = useCarritoContexto();
    const { productos, cargando, error, recargar } = useProductos();

    const [categoria, setCategoria] = useState("todas");
    const [busqueda, setBusqueda] = useState("");

    const productosFiltrados = useMemo(() => {
        const texto = busqueda.trim().toLowerCase();

        return productos.filter((producto) => {
            const pasaCategoria = categoria === "todas" || producto.categoria === categoria;
            const pasaBusqueda = producto.nombre.toLowerCase().includes(texto);
            return pasaCategoria && pasaBusqueda;
        });
    }, [productos, categoria, busqueda]);

    return {
        categoria,
        setCategoria,
        busqueda,
        setBusqueda,
        productosFiltrados,
        agregar,
        cargando,
        error,
        recargar
    };
}

import { createContext, useCallback, useContext, useEffect, useState } from "react";
import * as api from "../api/productoApi";

const ProductosContext = createContext(null);

export function ProductosProvider({ children }) {
    const [productos, setProductos] = useState([]);
    const [cargando, setCargando] = useState(true);
    const [error, setError] = useState("");
    const [cargado, setCargado] = useState(false);

    const recargar = useCallback(async () => {
        try {
            const lista = await api.getProductos();
            setProductos(lista);
            setCargado(true);
            setError("");
        } catch (fallo) {
            setError(fallo.message);
        } finally {
            setCargando(false);
        }
    }, []);

    useEffect(() => {
        recargar();
    }, [recargar]);

    async function agregarProducto(datos) {
        const creado = await api.crearProducto(datos);
        setProductos((actuales) => [...actuales, creado]);
        return creado;
    }

    async function actualizarProducto(id, datos) {
        const guardado = await api.actualizarProducto(id, datos);
        setProductos((actuales) => actuales.map((p) => (p.id === id ? guardado : p)));
        return guardado;
    }

    async function eliminarProducto(id) {
        await api.deleteProducto(id);
        setProductos((actuales) => actuales.filter((p) => p.id !== id));
    }

    const valor = {
        productos,
        cargando,
        cargado,
        error,
        recargar,
        agregarProducto,
        actualizarProducto,
        eliminarProducto
    };

    return <ProductosContext.Provider value={valor}>{children}</ProductosContext.Provider>;
}

export function useProductos() {
    const contexto = useContext(ProductosContext);

    if (!contexto) {
        throw new Error("useProductos debe usarse dentro de ProductosProvider.");
    }
    return contexto;
}

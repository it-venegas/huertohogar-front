import { useMemo } from "react";
import { useCarritoContexto } from "../../contexto/CarritoContext";
import { useSesion } from "../../auth/SesionContext";
import { useProductos } from "../../contexto/ProductosContext";

export function useInicio() {
    const { agregar } = useCarritoContexto();
    const { usuario } = useSesion();
    const { productos, cargando, error, recargar } = useProductos();

    const destacados = useMemo(() => productos.slice(0, 4), [productos]);

    return { destacados, usuario, agregar, cargando, error, recargar };
}

import { getProductos } from "../../api/productoApi";
import { useCargar } from "../../utilidades/useCargar";

export function useListaProductos() {
    const { datos, cargando, error, recargar } = useCargar(getProductos);

    return { productos: datos ?? [], cargando, error, recargar };
}

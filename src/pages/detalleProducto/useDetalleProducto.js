import { useParams } from "react-router-dom";
import { getProducto } from "../../api/productoApi";
import { useCargar } from "../../utilidades/useCargar";

export function useDetalleProducto() {
    const { id } = useParams();
    const { datos, cargando, error } = useCargar(() => getProducto(id), id);

    return { producto: datos, cargando, error };
}

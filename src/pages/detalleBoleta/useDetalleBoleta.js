import { useParams } from "react-router-dom";
import { getBoleta } from "../../api/boletaApi";
import { useCargar } from "../../utilidades/useCargar";

export function useDetalleBoleta() {
    const { id } = useParams();
    const { datos, cargando, error } = useCargar(() => getBoleta(id), id);

    return { boleta: datos, cargando, error };
}

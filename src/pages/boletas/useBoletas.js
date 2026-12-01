import { getBoletas } from "../../api/boletaApi";
import { useCargar } from "../../utilidades/useCargar";

export function useBoletas() {
    const { datos, cargando, error, recargar } = useCargar(getBoletas);

    return { boletas: datos ?? [], cargando, error, recargar };
}

import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useCarritoContexto } from "../../contexto/CarritoContext";
import { useProductos } from "../../contexto/ProductosContext";
import { useSesion } from "../../auth/SesionContext";
import { crearBoleta } from "../../api/boletaApi";
import { formatearPrecio } from "../../utilidades/validaciones";

export function useCarrito() {
    const { lineas, totales, cambiarCantidad, eliminar, vaciar } = useCarritoContexto();
    const { recargar } = useProductos();
    const { usuario } = useSesion();
    const navegar = useNavigate();
    const [aviso, setAviso] = useState(null);
    const [comprando, setComprando] = useState(false);

    async function finalizarCompra() {
        if (lineas.length === 0) {
            setAviso({
                tipo: "info",
                texto: "Tu carrito esta vacio. Agrega productos desde el catalogo."
            });
            return;
        }
        if (!usuario) {
            navegar("/login", { state: { desde: "/carrito" } });
            return;
        }

        setAviso(null);
        setComprando(true);
        try {
            const boleta = await crearBoleta(
                lineas.map(({ codigo, cantidad }) => ({ codigo, cantidad }))
            );
            vaciar();
            setAviso({
                tipo: "success",
                texto: `Compra registrada. Boleta numero ${boleta.id}, total ${formatearPrecio(boleta.total)}.`
            });
        } catch (error) {
            setAviso({ tipo: "danger", texto: error.message });
        }
        await recargar();
        setComprando(false);
    }

    function vaciarCarrito() {
        vaciar();
        setAviso(null);
    }

    return {
        lineas,
        totales,
        aviso,
        comprando,
        cambiarCantidad,
        eliminar,
        vaciarCarrito,
        finalizarCompra
    };
}

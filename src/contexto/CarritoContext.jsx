import { createContext, useContext, useEffect, useMemo, useState } from "react";
import { COSTO_ENVIO, MONTO_ENVIO_GRATIS } from "../datos/productos";

const CLAVE_CARRITO = "huertohogar.carrito";

const CarritoContext = createContext(null);

function leerCarritoGuardado() {
    try {
        const guardado = localStorage.getItem(CLAVE_CARRITO);
        const lista = guardado ? JSON.parse(guardado) : [];
        return Array.isArray(lista) ? lista : [];
    } catch (error) {
        console.warn("No se pudo leer el carrito guardado:", error);
        return [];
    }
}

export function CarritoProvider({ children }) {
    const [lineas, setLineas] = useState(leerCarritoGuardado);

    useEffect(() => {
        try {
            localStorage.setItem(CLAVE_CARRITO, JSON.stringify(lineas));
        } catch (error) {
            console.warn("No se pudo guardar el carrito:", error);
        }
    }, [lineas]);

    function agregar(producto, cantidad = 1) {
        setLineas((actuales) => {
            const existente = actuales.find((linea) => linea.codigo === producto.codigo);

            if (existente) {
                return actuales.map((linea) =>
                    linea.codigo === producto.codigo
                        ? {
                              ...linea,
                              cantidad: Math.min(linea.cantidad + cantidad, producto.stock)
                          }
                        : linea
                );
            }

            return [
                ...actuales,
                {
                    codigo: producto.codigo,
                    nombre: producto.nombre,
                    precio: producto.precio,
                    formato: producto.formato,
                    imagen: producto.imagen,
                    stock: producto.stock,
                    cantidad: Math.min(cantidad, producto.stock)
                }
            ];
        });
    }

    function cambiarCantidad(codigo, cantidad) {
        const numero = Number(cantidad);

        if (!Number.isInteger(numero) || numero < 1) {
            eliminar(codigo);
            return;
        }

        setLineas((actuales) =>
            actuales.map((linea) =>
                linea.codigo === codigo
                    ? { ...linea, cantidad: Math.min(numero, linea.stock) }
                    : linea
            )
        );
    }

    function eliminar(codigo) {
        setLineas((actuales) => actuales.filter((linea) => linea.codigo !== codigo));
    }

    function vaciar() {
        setLineas([]);
    }

    function sincronizarCon(productos) {
        setLineas((actuales) =>
            actuales.flatMap((linea) => {
                const producto = productos.find((p) => p.codigo === linea.codigo);

                if (!producto || producto.stock < 1) {
                    return [];
                }
                return [
                    {
                        ...linea,
                        nombre: producto.nombre,
                        precio: producto.precio,
                        formato: producto.formato,
                        imagen: producto.imagen,
                        stock: producto.stock,
                        cantidad: Math.min(linea.cantidad, producto.stock)
                    }
                ];
            })
        );
    }

    const totales = useMemo(() => {
        const subtotal = lineas.reduce((suma, linea) => suma + linea.precio * linea.cantidad, 0);
        const envio = subtotal === 0 || subtotal >= MONTO_ENVIO_GRATIS ? 0 : COSTO_ENVIO;
        const cantidadTotal = lineas.reduce((suma, linea) => suma + linea.cantidad, 0);

        return { subtotal, envio, total: subtotal + envio, cantidadTotal };
    }, [lineas]);

    const valor = {
        lineas,
        totales,
        agregar,
        cambiarCantidad,
        eliminar,
        vaciar,
        sincronizarCon
    };

    return <CarritoContext.Provider value={valor}>{children}</CarritoContext.Provider>;
}

export function useCarritoContexto() {
    const contexto = useContext(CarritoContext);

    if (!contexto) {
        throw new Error("useCarritoContexto debe usarse dentro de CarritoProvider.");
    }
    return contexto;
}

import { useCallback, useEffect, useRef, useState } from "react";

export function useCargar(pedirDatos, clave) {
    const [estado, setEstado] = useState({ datos: null, cargando: true, error: "" });

    const ultima = useRef(0);
    const funcion = useRef(pedirDatos);
    funcion.current = pedirDatos;

    const recargar = useCallback(async () => {
        const numero = ++ultima.current;
        try {
            const datos = await funcion.current();
            if (numero === ultima.current) {
                setEstado({ datos, cargando: false, error: "" });
            }
        } catch (error) {
            if (numero === ultima.current) {
                setEstado({ datos: null, cargando: false, error: error.message });
            }
        }
    }, []);

    useEffect(() => {
        setEstado({ datos: null, cargando: true, error: "" });
        recargar();
        return () => {
            ultima.current += 1;
        };
    }, [clave, recargar]);

    return { ...estado, recargar };
}

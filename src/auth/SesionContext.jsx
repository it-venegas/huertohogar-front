import { createContext, useContext, useEffect, useState } from "react";
import * as auth from "../api/authApi";
import { configurarPerdidaDeSesion } from "../api/client";

const CLAVES_ANTIGUAS = [
    "huertohogar.sesion",
    "huertohogar.registrados",
    "huertohogar.productos"
];

const SesionContext = createContext(null);

export function SesionProvider({ children }) {
    const [usuario, setUsuario] = useState(null);
    const [cargando, setCargando] = useState(true);

    useEffect(() => {
        let activo = true;
        CLAVES_ANTIGUAS.forEach((clave) => localStorage.removeItem(clave));
        configurarPerdidaDeSesion(() => setUsuario(null));

        auth.recuperarSesion()
            .then((recuperado) => activo && setUsuario(recuperado))
            .catch(() => {
            })
            .finally(() => activo && setCargando(false));

        return () => {
            activo = false;
        };
    }, []);

    async function iniciarSesion(correo, contrasena) {
        const nuevo = await auth.login(correo, contrasena);
        setUsuario(nuevo);
        return nuevo;
    }

    async function cerrarSesion() {
        try {
            await auth.cerrarSesion();
        } catch (error) {
            console.warn("No se pudo avisar al servidor del cierre de sesion:", error);
        } finally {
            setUsuario(null);
        }
    }

    function registrar(datos) {
        return auth.registro(datos);
    }

    const valor = { usuario, cargando, iniciarSesion, cerrarSesion, registrar };

    return <SesionContext.Provider value={valor}>{children}</SesionContext.Provider>;
}

export function useSesion() {
    const contexto = useContext(SesionContext);

    if (!contexto) {
        throw new Error("useSesion debe usarse dentro de SesionProvider.");
    }
    return contexto;
}

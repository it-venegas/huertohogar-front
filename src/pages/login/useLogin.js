import { useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { useFormulario } from "../../utilidades/useFormulario";
import { validarCorreo, validarContrasena } from "../../utilidades/validaciones";
import { useSesion } from "../../auth/SesionContext";
import { ROLES, rutaInicial } from "../../auth/roles";

const REGLAS = {
    correo: (valor) => validarCorreo(valor),
    contrasena: (valor) => validarContrasena(valor)
};

export function useLogin() {
    const navegar = useNavigate();
    const ubicacion = useLocation();
    const { iniciarSesion } = useSesion();
    const [aviso, setAviso] = useState(null);
    const [enviando, setEnviando] = useState(false);

    const formulario = useFormulario({ correo: "", contrasena: "" }, REGLAS);

    async function enviar(evento) {
        evento.preventDefault();

        if (!formulario.validarTodo()) {
            setAviso({
                tipo: "danger",
                texto: "Revisa los campos marcados en rojo antes de continuar."
            });
            return;
        }

        setAviso(null);
        setEnviando(true);
        try {
            const usuario = await iniciarSesion(
                formulario.valores.correo.trim(),
                formulario.valores.contrasena
            );
            const volverA = usuario.rol === ROLES.CLIENTE ? ubicacion.state?.desde : null;
            navegar(volverA ?? rutaInicial(usuario.rol), { replace: true });
        } catch (error) {
            setAviso({ tipo: "danger", texto: error.message });
            setEnviando(false);
        }
    }

    return { ...formulario, aviso, enviando, enviar };
}

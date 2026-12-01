import { useState } from "react";
import * as api from "../../api/usuarioApi";
import { useCargar } from "../../utilidades/useCargar";
import { useFormulario } from "../../utilidades/useFormulario";
import { validarTexto, validarCorreo, validarContrasena } from "../../utilidades/validaciones";
import { ROLES } from "../../auth/roles";
import { useSesion } from "../../auth/SesionContext";

const VALORES_INICIALES = {
    nombre: "",
    correo: "",
    contrasena: "",
    rol: ROLES.CLIENTE
};

export function useUsuarios() {
    const { usuario: actual } = useSesion();
    const { datos, cargando, error, recargar } = useCargar(api.getUsuarios);
    const [editandoId, setEditandoId] = useState(null);
    const [aviso, setAviso] = useState(null);
    const [guardando, setGuardando] = useState(false);

    const reglas = {
        nombre: (valor) => validarTexto(valor, "el nombre", 151),
        correo: (valor) => validarCorreo(valor),
        contrasena: (valor) =>
            editandoId !== null && valor === "" ? null : validarContrasena(valor)
    };
    const formulario = useFormulario(VALORES_INICIALES, reglas);

    function avisar(tipo, texto) {
        setAviso({ tipo, texto });
    }

    function cerrarEdicion() {
        setEditandoId(null);
        formulario.limpiar();
    }

    function editar(usuario) {
        setEditandoId(usuario.id);
        formulario.cargar({
            nombre: usuario.nombre,
            correo: usuario.correo,
            contrasena: "",
            rol: usuario.rol
        });
        avisar("info", `Editando a ${usuario.nombre}.`);
    }

    function cancelarEdicion() {
        cerrarEdicion();
        setAviso(null);
    }

    async function enviar(evento) {
        evento.preventDefault();

        if (!formulario.validarTodo()) {
            avisar("danger", "Revisa los campos marcados en rojo antes de guardar.");
            return;
        }

        const { nombre, correo, contrasena, rol } = formulario.valores;
        const cuerpo = { nombre: nombre.trim(), correo: correo.trim(), contrasena, rol };

        setGuardando(true);
        try {
            if (editandoId === null) {
                await api.crearUsuario(cuerpo);
                avisar("success", `${cuerpo.nombre} se agrego a los usuarios.`);
            } else {
                await api.actualizarUsuario(editandoId, cuerpo);
                avisar("success", `Se guardaron los cambios de ${cuerpo.nombre}.`);
            }
            cerrarEdicion();
            await recargar();
        } catch (fallo) {
            avisar("danger", fallo.message);
        } finally {
            setGuardando(false);
        }
    }

    async function eliminar(usuario) {
        if (!window.confirm(`Eliminar la cuenta de ${usuario.nombre}?`)) {
            return;
        }
        try {
            await api.deleteUsuario(usuario.id);
            if (usuario.id === editandoId) {
                cerrarEdicion();
            }
            avisar("success", `${usuario.nombre} se elimino.`);
            await recargar();
        } catch (fallo) {
            avisar("danger", fallo.message);
        }
    }

    return {
        ...formulario,
        usuarios: datos ?? [],
        actual,
        cargando,
        error,
        recargar,
        aviso,
        guardando,
        editando: editandoId !== null,
        editar,
        cancelarEdicion,
        enviar,
        eliminar
    };
}

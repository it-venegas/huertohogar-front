import { useState } from "react";
import { validarFormulario } from "./validaciones";

export function useFormulario(valoresIniciales, reglas) {
    const [valores, setValores] = useState(valoresIniciales);
    const [tocados, setTocados] = useState({});
    const [errores, setErrores] = useState({});

    function manejarCambio(campo, valor) {
        const nuevosValores = { ...valores, [campo]: valor };
        setValores(nuevosValores);
        setErrores(validarFormulario(nuevosValores, reglas));
    }

    function manejarBlur(campo) {
        setTocados((actuales) => ({ ...actuales, [campo]: true }));
        setErrores(validarFormulario(valores, reglas));
    }

    function validarTodo() {
        const nuevosErrores = validarFormulario(valores, reglas);
        setErrores(nuevosErrores);

        const todosTocados = {};
        Object.keys(reglas).forEach((campo) => {
            todosTocados[campo] = true;
        });
        setTocados(todosTocados);

        return Object.keys(nuevosErrores).length === 0;
    }

    function limpiar() {
        setValores(valoresIniciales);
        setTocados({});
        setErrores({});
    }

    function cargar(nuevosValores) {
        setValores(nuevosValores);
        setTocados({});
        setErrores({});
    }

    return { valores, errores, tocados, manejarCambio, manejarBlur, validarTodo, limpiar, cargar };
}

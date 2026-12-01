import { useState } from "react";
import { useFormulario } from "../../utilidades/useFormulario";
import {
    validarCodigo,
    validarTexto,
    validarEntero,
    formatearPrecio
} from "../../utilidades/validaciones";
import { CATEGORIAS } from "../../datos/productos";
import { useProductos } from "../../contexto/ProductosContext";

export const CATEGORIAS_PRODUCTO = CATEGORIAS.filter((c) => c.valor !== "todas");

const REGLAS = {
    codigo: (valor) => validarCodigo(valor),
    nombre: (valor) => validarTexto(valor, "el nombre", 50),
    formato: (valor) => validarTexto(valor, "el formato", 30),
    precio: (valor) => validarEntero(valor, "el precio", 1),
    stock: (valor) => validarEntero(valor, "el stock", 0)
};

const VALORES_INICIALES = {
    codigo: "",
    nombre: "",
    categoria: CATEGORIAS_PRODUCTO[0].valor,
    formato: "",
    precio: "",
    stock: "",
    imagen: ""
};

export function useAdmin() {
    const {
        productos,
        cargando,
        error,
        recargar,
        agregarProducto,
        actualizarProducto,
        eliminarProducto
    } = useProductos();
    const [aviso, setAviso] = useState(null);
    const [editandoId, setEditandoId] = useState(null);
    const [guardando, setGuardando] = useState(false);

    const formulario = useFormulario(VALORES_INICIALES, REGLAS);

    function avisar(tipo, texto) {
        setAviso({ tipo, texto });
    }

    function editar(producto) {
        setEditandoId(producto.id);
        formulario.cargar({
            codigo: producto.codigo,
            nombre: producto.nombre,
            categoria: producto.categoria,
            formato: producto.formato,
            precio: String(producto.precio),
            stock: String(producto.stock),
            imagen: producto.imagen
        });
        avisar("info", `Editando ${producto.nombre}. Cambia los datos en el formulario.`);
    }

    function cancelarEdicion() {
        setEditandoId(null);
        formulario.limpiar();
        setAviso(null);
    }

    async function enviar(evento) {
        evento.preventDefault();

        if (!formulario.validarTodo()) {
            avisar("danger", "Revisa los campos marcados en rojo antes de guardar.");
            return;
        }

        const { codigo, nombre, categoria, formato, precio, stock, imagen } = formulario.valores;
        const datos = {
            codigo: codigo.trim(),
            nombre: nombre.trim(),
            categoria,
            formato: formato.trim(),
            precio: Number(precio),
            stock: Number(stock),
            imagen: imagen.trim()
        };

        setGuardando(true);
        try {
            if (editandoId === null) {
                await agregarProducto(datos);
                avisar("success", `${datos.nombre} se agrego al catalogo.`);
            } else {
                await actualizarProducto(editandoId, datos);
                avisar("success", `Se guardaron los cambios de ${datos.nombre}.`);
                setEditandoId(null);
            }
            formulario.limpiar();
        } catch (fallo) {
            avisar("danger", fallo.message);
        } finally {
            setGuardando(false);
        }
    }

    async function eliminar(producto) {
        if (!window.confirm(`Eliminar ${producto.nombre} del catalogo?`)) {
            return;
        }
        try {
            await eliminarProducto(producto.id);
            if (producto.id === editandoId) {
                setEditandoId(null);
                formulario.limpiar();
            }
            avisar("success", `${producto.nombre} se elimino del catalogo.`);
        } catch (fallo) {
            avisar("danger", fallo.message);
        }
    }

    async function actualizarPrecio(codigo, precio) {
        const producto = productos.find((p) => p.codigo === codigo);
        const { id, ...datos } = producto;

        try {
            await actualizarProducto(id, { ...datos, precio });
            if (producto.id === editandoId) {
                setEditandoId(null);
                formulario.limpiar();
            }
            avisar(
                "success",
                `El precio de ${producto.nombre} ahora es ${formatearPrecio(precio)}.`
            );
        } catch (fallo) {
            avisar("danger", fallo.message);
        }
    }

    return {
        ...formulario,
        productos,
        cargando,
        error,
        recargar,
        aviso,
        guardando,
        editando: editandoId !== null,
        editar,
        cancelarEdicion,
        enviar,
        eliminar,
        actualizarPrecio
    };
}

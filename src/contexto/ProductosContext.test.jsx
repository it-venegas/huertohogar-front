import { renderHook, act } from "@testing-library/react";
import { describe, it, expect, vi } from "vitest";
import { ProductosProvider, useProductos } from "./ProductosContext";
import { login } from "../api/authApi";
import { servidor } from "../test/apiFalsa";
import { asentar } from "../test/renderizar";

const nuevo = {
    codigo: "fr004",
    nombre: "Peras",
    categoria: "frutas",
    precio: 1500,
    formato: "kilo",
    stock: 30,
    imagen: ""
};

async function usarProductos({ comoAdmin = true } = {}) {
    if (comoAdmin) {
        await login("admin@duoc.cl", "admin123");
    }
    const hook = renderHook(() => useProductos(), { wrapper: ProductosProvider });
    await asentar();
    return hook;
}

describe("ProductosContext", () => {
    it("carga el catalogo desde el servidor", async () => {
        const { result } = await usarProductos();

        expect(result.current.productos).toHaveLength(8);
        expect(result.current.cargado).toBe(true);
    });

    it("agrega un producto con los datos que devuelve el servidor", async () => {
        const { result } = await usarProductos();
        await act(() => result.current.agregarProducto(nuevo));

        expect(result.current.productos).toHaveLength(9);
        expect(result.current.productos.at(-1)).toMatchObject({ id: 9, codigo: "FR004" });
    });

    it("si el servidor rechaza el cambio, la lista no cambia", async () => {
        const { result } = await usarProductos();

        await expect(
            result.current.agregarProducto({ ...nuevo, codigo: "fr001" })
        ).rejects.toThrow(/Ya existe un producto con el codigo FR001/);
        expect(result.current.productos).toHaveLength(8);
    });

    it("actualiza un producto", async () => {
        const { result } = await usarProductos();
        const { id, ...datos } = result.current.productos[0];
        await act(() => result.current.actualizarProducto(id, { ...datos, precio: 1500 }));

        expect(result.current.productos[0].precio).toBe(1500);
    });

    it("elimina un producto", async () => {
        const { result } = await usarProductos();
        await act(() => result.current.eliminarProducto(1));

        expect(result.current.productos).toHaveLength(7);
    });

    it("sin ser administrador no puede modificar", async () => {
        const { result } = await usarProductos({ comoAdmin: false });

        await expect(result.current.eliminarProducto(1)).rejects.toMatchObject({ estado: 401 });
        expect(result.current.productos).toHaveLength(8);
    });

    it("muestra el error si el servidor esta apagado y permite reintentar", async () => {
        servidor.apagado = true;
        const { result } = await usarProductos({ comoAdmin: false });

        expect(result.current.error).toMatch(/No se pudo conectar/);
        expect(result.current.cargado).toBe(false);

        servidor.apagado = false;
        await act(() => result.current.recargar());
        expect(result.current.productos).toHaveLength(8);
        expect(result.current.error).toBe("");
    });

    it("lanza un error si se usa fuera del Provider", () => {
        const silencio = vi.spyOn(console, "error").mockImplementation(() => {});

        expect(() => renderHook(() => useProductos())).toThrow(/ProductosProvider/);
        silencio.mockRestore();
    });
});

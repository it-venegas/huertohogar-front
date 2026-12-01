import { renderHook, act } from "@testing-library/react";
import { describe, it, expect, vi } from "vitest";
import { SesionProvider, useSesion } from "./SesionContext";
import { servidor, sesionComo } from "../test/apiFalsa";
import { asentar } from "../test/renderizar";

async function usarSesion() {
    const hook = renderHook(() => useSesion(), { wrapper: SesionProvider });
    await asentar();
    return hook;
}

describe("SesionContext", () => {
    it("sin cookie parte como visitante", async () => {
        const { result } = await usarSesion();

        expect(result.current.cargando).toBe(false);
        expect(result.current.usuario).toBeNull();
    });

    it("recupera la sesion al recargar la pagina", async () => {
        sesionComo("vendedor@duoc.cl");
        const { result } = await usarSesion();

        expect(result.current.usuario.rol).toBe("VENDEDOR");
    });

    it("inicia y cierra sesion", async () => {
        const { result } = await usarSesion();

        await act(() => result.current.iniciarSesion("cliente@gmail.com", "cliente1"));
        expect(result.current.usuario.nombre).toBe("Josefa Munoz");

        await act(() => result.current.cerrarSesion());
        expect(result.current.usuario).toBeNull();
        expect(servidor.cookie).toBeNull();
    });

    it("borra las claves que guardaba la version anterior", async () => {
        localStorage.setItem("huertohogar.registrados", "[]");
        await usarSesion();

        expect(localStorage.getItem("huertohogar.registrados")).toBeNull();
    });

    it("lanza un error si se usa fuera del Provider", () => {
        const silencio = vi.spyOn(console, "error").mockImplementation(() => {});

        expect(() => renderHook(() => useSesion())).toThrow(/SesionProvider/);
        silencio.mockRestore();
    });
});

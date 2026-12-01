import { describe, it, expect, vi } from "vitest";
import { request, renovarSesion, configurarPerdidaDeSesion, URL_BASE } from "./client";
import { login, cerrarSesion } from "./authApi";
import { servidor, sesionComo } from "../test/apiFalsa";

const ultima = () => servidor.llamadas.at(-1);
const refrescos = () => servidor.llamadas.filter((l) => l.ruta === "/auth/refresh").length;

describe("Cliente HTTP", () => {
    it("usa rutas versionadas y envia las cookies", async () => {
        await request("/productos");

        expect(URL_BASE).toMatch(/\/api\/v1$/);
        expect(ultima().url).toBe(`${URL_BASE}/productos`);
        expect(ultima().credentials).toBe("include");
    });

    it("despues de iniciar sesion envia el token", async () => {
        await login("admin@duoc.cl", "admin123");
        await request("/usuarios");

        expect(ultima().headers.Authorization).toBe(`Bearer ${servidor.token}`);
    });

    it("no guarda el token en localStorage", async () => {
        await login("admin@duoc.cl", "admin123");

        expect(JSON.stringify({ ...localStorage })).not.toContain(servidor.token);
    });

    it("al cerrar sesion deja de enviar el token", async () => {
        await login("admin@duoc.cl", "admin123");
        await cerrarSesion();
        await request("/productos");

        expect(ultima().headers.Authorization).toBeUndefined();
    });

    it("si el token vencio, lo renueva y repite la peticion", async () => {
        await login("admin@duoc.cl", "admin123");
        servidor.token = "vencido";

        const usuarios = await request("/usuarios");

        expect(usuarios).toHaveLength(3);
        expect(refrescos()).toBe(1);
    });

    it("dos peticiones vencidas a la vez comparten una sola renovacion", async () => {
        await login("admin@duoc.cl", "admin123");
        servidor.token = "vencido";

        await Promise.all([request("/usuarios"), request("/boletas")]);

        expect(refrescos()).toBe(1);
    });

    it("dos llamadas a renovar a la vez hacen una sola peticion", async () => {
        sesionComo("cliente@gmail.com");

        await Promise.all([renovarSesion(), renovarSesion()]);

        expect(refrescos()).toBe(1);
    });

    it("si no se puede renovar, avisa que la sesion se perdio", async () => {
        await login("admin@duoc.cl", "admin123");
        const aviso = vi.fn();
        configurarPerdidaDeSesion(aviso);
        servidor.token = "vencido";
        servidor.cookie = null;

        await expect(request("/usuarios")).rejects.toMatchObject({ estado: 401 });
        expect(aviso).toHaveBeenCalledTimes(1);
    });

    it("entrega el mensaje y el codigo de error del servidor", async () => {
        await expect(request("/productos/999")).rejects.toMatchObject({
            estado: 404,
            message: "No existe un producto."
        });
    });

    it("explica cuando el servidor esta apagado", async () => {
        servidor.apagado = true;

        await expect(request("/productos")).rejects.toThrow(/No se pudo conectar/);
    });
});

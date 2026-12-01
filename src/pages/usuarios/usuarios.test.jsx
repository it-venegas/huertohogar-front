import { screen, fireEvent } from "@testing-library/react";
import { describe, it, expect, vi, afterEach } from "vitest";
import App from "../../App";
import { renderizar, asentar } from "../../test/renderizar";
import { servidor, sesionComo } from "../../test/apiFalsa";

async function abrir() {
    sesionComo("admin@duoc.cl");
    await renderizar(<App />, { ruta: "/usuarios" });
    await asentar();
}

function escribir(etiqueta, valor) {
    fireEvent.change(screen.getByLabelText(etiqueta), { target: { value: valor } });
}

async function pulsar(nombre) {
    fireEvent.click(screen.getByRole("button", { name: nombre }));
    await asentar();
}

afterEach(() => {
    vi.restoreAllMocks();
});

describe("Vista Usuarios", () => {
    it("lista las cuentas y no deja eliminar la propia", async () => {
        await abrir();

        expect(screen.getByText("Francisca Silva")).toBeInTheDocument();
        expect(
            screen.queryByRole("button", { name: "Eliminar a Isabel Torres" })
        ).not.toBeInTheDocument();
    });

    it("crea un usuario con el rol elegido", async () => {
        await abrir();
        escribir(/^Nombre completo/, "Pedro Rojas");
        escribir(/^Correo/, "pedro@duoc.cl");
        escribir(/^Contrasena/, "clave1");
        escribir("Rol", "VENDEDOR");
        await pulsar("Agregar usuario");

        expect(screen.getByText("Pedro Rojas")).toBeInTheDocument();
        expect(servidor.usuarios.at(-1).rol).toBe("VENDEDOR");
    });

    it("exige la contrasena al crear", async () => {
        await abrir();
        escribir(/^Nombre completo/, "Pedro Rojas");
        escribir(/^Correo/, "pedro@duoc.cl");
        await pulsar("Agregar usuario");

        expect(screen.getByText("Ingresa una contrasena para continuar.")).toBeInTheDocument();
        expect(servidor.usuarios).toHaveLength(3);
    });

    it("al editar permite dejar la contrasena vacia", async () => {
        await abrir();
        await pulsar("Editar a Francisca Silva");
        escribir(/^Nombre completo/, "Francisca Soto");
        await pulsar("Guardar cambios");

        expect(screen.getByText("Francisca Soto")).toBeInTheDocument();
        expect(servidor.usuarios[1].clave).toBe("venta123");
    });

    it("elimina una cuenta despues de confirmar", async () => {
        vi.spyOn(window, "confirm").mockReturnValue(true);
        await abrir();
        await pulsar("Eliminar a Josefa Munoz");

        expect(screen.queryByText("Josefa Munoz")).not.toBeInTheDocument();
        expect(servidor.usuarios).toHaveLength(2);
    });
});

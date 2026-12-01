import { screen, fireEvent } from "@testing-library/react";
import { describe, it, expect } from "vitest";
import App from "../../App";
import { renderizar, asentar } from "../../test/renderizar";
import { sesionComo } from "../../test/apiFalsa";

describe("Productos del vendedor", () => {
    it("muestra la lista sin botones para modificar", async () => {
        sesionComo("vendedor@duoc.cl");
        await renderizar(<App />, { ruta: "/panel/productos" });
        await asentar();

        expect(screen.getByText("Palta Hass")).toBeInTheDocument();
        for (const nombre of ["Editar", "Eliminar", "Guardar"]) {
            expect(screen.queryByRole("button", { name: nombre })).not.toBeInTheDocument();
        }
    });

    it("abre el detalle de un producto", async () => {
        sesionComo("vendedor@duoc.cl");
        await renderizar(<App />, { ruta: "/panel/productos" });
        await asentar();

        fireEvent.click(screen.getByRole("link", { name: "Ver detalle de Manzanas Fuji" }));
        await asentar();

        expect(screen.getByText("Detalle del producto")).toBeInTheDocument();
        expect(screen.getByText("malla de 1 kilo")).toBeInTheDocument();
        expect(screen.getByText("Frutas Frescas")).toBeInTheDocument();
    });

    it("avisa si el producto no existe", async () => {
        sesionComo("vendedor@duoc.cl");
        await renderizar(<App />, { ruta: "/panel/productos/999" });
        await asentar();

        expect(screen.getByRole("alert")).toHaveTextContent("No existe un producto.");
    });
});

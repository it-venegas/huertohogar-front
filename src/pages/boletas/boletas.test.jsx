import { screen, fireEvent } from "@testing-library/react";
import { describe, it, expect } from "vitest";
import App from "../../App";
import { renderizar, asentar } from "../../test/renderizar";
import { servidor, sesionComo } from "../../test/apiFalsa";

const boleta = {
    id: 1,
    fecha: "2026-12-01T14:30:00",
    cliente: "Josefa Munoz",
    correo: "cliente@gmail.com",
    subtotal: 2400,
    envio: 2000,
    total: 4400,
    detalles: [
        { codigo: "FR001", nombre: "Manzanas Fuji", precioUnitario: 1200, cantidad: 2, subtotal: 2400 }
    ]
};

async function abrir(ruta) {
    sesionComo("vendedor@duoc.cl");
    await renderizar(<App />, { ruta });
    await asentar();
}

describe("Ordenes", () => {
    it("avisa cuando no hay ordenes", async () => {
        await abrir("/boletas");

        expect(screen.getByText("Todavia no hay ordenes.")).toBeInTheDocument();
    });

    it("lista las ordenes y abre el detalle", async () => {
        servidor.boletas.push(boleta);
        await abrir("/boletas");
        expect(screen.getByText("Josefa Munoz")).toBeInTheDocument();

        fireEvent.click(screen.getByRole("link", { name: "Ver detalle de la orden 1" }));
        await asentar();

        expect(screen.getByText("Orden numero 1")).toBeInTheDocument();
        expect(screen.getByText("Manzanas Fuji")).toBeInTheDocument();
        expect(screen.getByText(/Total: .*4\.400/)).toBeInTheDocument();
    });

    it("avisa si la orden no existe", async () => {
        await abrir("/boletas/99");

        expect(screen.getByRole("alert")).toHaveTextContent("No existe la boleta 99.");
    });
});

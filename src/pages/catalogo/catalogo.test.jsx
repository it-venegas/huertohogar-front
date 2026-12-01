import { screen, fireEvent } from "@testing-library/react";
import { describe, it, expect } from "vitest";
import Catalogo from "./catalogo";
import { renderizar } from "../../test/renderizar";
import { servidor } from "../../test/apiFalsa";

describe("Vista Catalogo", async () => {
    it("muestra los 8 productos al entrar", async () => {
        await renderizar(<Catalogo />);

        expect(screen.getByText("8 productos")).toBeInTheDocument();
        expect(screen.getAllByRole("button", { name: "Agregar al carrito" })).toHaveLength(8);
    });

    it("filtra por categoria", async () => {
        await renderizar(<Catalogo />);
        fireEvent.click(screen.getByRole("button", { name: "Frutas Frescas" }));

        expect(screen.getByText("3 productos")).toBeInTheDocument();
        expect(screen.getByText("Manzanas Fuji")).toBeInTheDocument();
        expect(screen.queryByText("Palta Hass")).not.toBeInTheDocument();
    });

    it("filtra por el texto del buscador, sin importar mayusculas", async () => {
        await renderizar(<Catalogo />);
        fireEvent.change(screen.getByLabelText("Buscar producto"), {
            target: { value: "PALTA" }
        });

        expect(screen.getByText("1 producto")).toBeInTheDocument();
        expect(screen.getByText("Palta Hass")).toBeInTheDocument();
    });

    it("avisa cuando ninguna busqueda coincide", async () => {
        await renderizar(<Catalogo />);
        fireEvent.change(screen.getByLabelText("Buscar producto"), {
            target: { value: "chocolate" }
        });

        expect(screen.getByText("No encontramos productos con esa busqueda.")).toBeInTheDocument();
    });

    it("al agregar, la tarjeta confirma con 'Agregado!'", async () => {
        await renderizar(<Catalogo />);
        fireEvent.click(screen.getAllByRole("button", { name: "Agregar al carrito" })[0]);

        expect(screen.getByRole("button", { name: "Agregado!" })).toBeInTheDocument();
        expect(JSON.parse(localStorage.getItem("huertohogar.carrito"))).toHaveLength(1);
    });

    it("avisa si no puede conectar con el servidor", async () => {
        servidor.apagado = true;
        await renderizar(<Catalogo />);

        expect(screen.getByRole("alert")).toHaveTextContent(/No se pudo conectar/);
        expect(screen.getByRole("button", { name: "Reintentar" })).toBeInTheDocument();
    });
});

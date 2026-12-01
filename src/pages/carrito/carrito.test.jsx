import { screen, fireEvent } from "@testing-library/react";
import { describe, it, expect } from "vitest";
import { Routes, Route } from "react-router-dom";
import Carrito from "./carrito";
import { renderizar, asentar } from "../../test/renderizar";
import { servidor, sesionComo } from "../../test/apiFalsa";

function guardarCarrito(lineas) {
    localStorage.setItem("huertohogar.carrito", JSON.stringify(lineas));
}

const manzanas = {
    codigo: "FR001",
    nombre: "Manzanas Fuji",
    precio: 1200,
    imagen: "/img/manzana.jpg",
    stock: 150,
    cantidad: 2
};

describe("Vista Carrito", async () => {
    it("indica que el carrito esta vacio", async () => {
        await renderizar(<Carrito />);
        expect(screen.getByText(/Tu carrito esta vacio/)).toBeInTheDocument();
    });

    it("muestra los productos guardados y sus totales", async () => {
        guardarCarrito([manzanas]);
        await renderizar(<Carrito />);

        expect(screen.getByText("Manzanas Fuji")).toBeInTheDocument();
        expect(screen.getByText(/Subtotal: .*2\.400/)).toBeInTheDocument();
        expect(screen.getByText(/Envio: .*2\.000/)).toBeInTheDocument();
        expect(screen.getByText(/Total: .*4\.400/)).toBeInTheDocument();
    });

    it("quitar un producto lo saca de la tabla", async () => {
        guardarCarrito([manzanas]);
        await renderizar(<Carrito />);

        fireEvent.click(screen.getByRole("button", { name: "Quitar" }));
        expect(screen.getByText(/Tu carrito esta vacio/)).toBeInTheDocument();
    });

    it("finalizar compra con el carrito vacio muestra un aviso", async () => {
        await renderizar(<Carrito />);
        fireEvent.click(screen.getByRole("button", { name: "Finalizar compra" }));

        expect(screen.getByText(/Agrega productos desde el catalogo/)).toBeInTheDocument();
    });

    it("vaciar carrito elimina todas las lineas", async () => {
        guardarCarrito([manzanas]);
        await renderizar(<Carrito />);

        fireEvent.click(screen.getByRole("button", { name: "Vaciar carrito" }));
        expect(screen.getByText(/Tu carrito esta vacio/)).toBeInTheDocument();
    });
});

describe("Finalizar compra", () => {
    async function comprar() {
        fireEvent.click(screen.getByRole("button", { name: "Finalizar compra" }));
        await asentar();
    }

    it("sin sesion lleva al login y conserva el carrito", async () => {
        guardarCarrito([manzanas]);
        await renderizar(
            <Routes>
                <Route path="/carrito" element={<Carrito />} />
                <Route path="/login" element={<p>Pagina de login</p>} />
            </Routes>,
            { ruta: "/carrito" }
        );
        await comprar();

        expect(screen.getByText("Pagina de login")).toBeInTheDocument();
        expect(JSON.parse(localStorage.getItem("huertohogar.carrito"))).toHaveLength(1);
    });

    it("registra la boleta enviando solo codigos y cantidades", async () => {
        sesionComo("cliente@gmail.com");
        guardarCarrito([manzanas]);
        await renderizar(<Carrito />);
        await comprar();

        expect(screen.getByText(/Boleta numero 1, total .*4\.400/)).toBeInTheDocument();
        expect(screen.getByText(/Tu carrito esta vacio/)).toBeInTheDocument();
        expect(servidor.productos[0].stock).toBe(148);

        const envio = servidor.llamadas.find((l) => l.ruta === "/boletas");
        expect(envio.datos).toEqual({ items: [{ codigo: "FR001", cantidad: 2 }] });
    });

    it("si no hay stock muestra el motivo y conserva el carrito", async () => {
        sesionComo("cliente@gmail.com");
        servidor.productos[0].stock = 1;
        guardarCarrito([manzanas]);
        await renderizar(<Carrito />);
        await comprar();

        expect(screen.getByText(/No hay stock suficiente de Manzanas Fuji/)).toBeInTheDocument();
        expect(screen.getByText("Manzanas Fuji")).toBeInTheDocument();
    });
});

import { screen, fireEvent } from "@testing-library/react";
import { describe, it, expect } from "vitest";
import App from "./App";
import { renderizar, asentar } from "./test/renderizar";
import { sesionComo, servidor } from "./test/apiFalsa";

const enlace = (nombre) => screen.queryByRole("link", { name: nombre });

describe("App", () => {
    it("renderiza sin errores y muestra la pagina de inicio", async () => {
        await renderizar(<App />);
        expect(screen.getByText("Productos Destacados")).toBeInTheDocument();
        expect(screen.getByText("Manzanas Fuji")).toBeInTheDocument();
    });

    it("muestra la barra de navegacion en todas las paginas", async () => {
        await renderizar(<App />, { ruta: "/login" });
        expect(enlace("Catalogo")).toBeInTheDocument();
        expect(screen.getByText("Logeate")).toBeInTheDocument();
    });

    it("una direccion que no existe vuelve al inicio", async () => {
        await renderizar(<App />, { ruta: "/pagina-que-no-existe" });
        expect(screen.getByText("Productos Destacados")).toBeInTheDocument();
    });

    it("el contador del carrito en la barra sube al agregar un producto", async () => {
        const { container } = await renderizar(<App />, { ruta: "/catalogo" });

        expect(container.querySelector(".contadorCarrito")).toBeNull();

        const botones = screen.getAllByRole("button", { name: "Agregar al carrito" });
        fireEvent.click(botones[0]);

        expect(container.querySelector(".contadorCarrito")).toHaveTextContent("1");
    });

    it("al cargar el catalogo corrige los precios guardados en el carrito", async () => {
        localStorage.setItem(
            "huertohogar.carrito",
            JSON.stringify([{ codigo: "FR001", nombre: "Manzanas", precio: 1, cantidad: 2 }])
        );
        await renderizar(<App />, { ruta: "/carrito" });

        expect(screen.getByText(/Subtotal: .*2\.400/)).toBeInTheDocument();
    });

    it("si el servidor esta apagado no borra el carrito", async () => {
        servidor.apagado = true;
        localStorage.setItem(
            "huertohogar.carrito",
            JSON.stringify([{ codigo: "FR001", nombre: "Manzanas", precio: 1200, cantidad: 2 }])
        );
        await renderizar(<App />, { ruta: "/carrito" });

        expect(screen.getByText("Manzanas")).toBeInTheDocument();
    });
});

describe("Visitante y cliente", () => {
    it("el visitante ve Login y Registrate, sin secciones de gestion", async () => {
        await renderizar(<App />);

        expect(enlace("Login")).toBeInTheDocument();
        expect(enlace("Admin")).not.toBeInTheDocument();
        expect(enlace("Ordenes")).not.toBeInTheDocument();
    });

    it("el cliente solo ve la tienda", async () => {
        sesionComo("cliente@gmail.com");
        await renderizar(<App />);

        expect(screen.getByText("Josefa Munoz")).toBeInTheDocument();
        expect(enlace("Login")).not.toBeInTheDocument();
        expect(enlace("Admin")).not.toBeInTheDocument();
        expect(enlace("Ordenes")).not.toBeInTheDocument();
    });

    for (const ruta of ["/admin", "/usuarios", "/boletas", "/panel/productos"]) {
        it(`el cliente no entra a ${ruta}`, async () => {
            sesionComo("cliente@gmail.com");
            await renderizar(<App />, { ruta });

            expect(screen.getByText(/No tienes acceso a esta seccion/)).toBeInTheDocument();
        });

        it(`sin sesion, ${ruta} lleva al login`, async () => {
            await renderizar(<App />, { ruta });

            expect(screen.getByText("Logeate")).toBeInTheDocument();
        });
    }
});

describe("Vendedor", () => {
    it("su menu solo tiene Productos y Ordenes", async () => {
        sesionComo("vendedor@duoc.cl");
        await renderizar(<App />, { ruta: "/panel/productos" });

        expect(enlace("Productos")).toBeInTheDocument();
        expect(enlace("Ordenes")).toBeInTheDocument();
        for (const oculto of ["Home", "Catalogo", "Carrito", "Admin", "Usuarios"]) {
            expect(enlace(oculto)).not.toBeInTheDocument();
        }
    });

    for (const ruta of ["/", "/catalogo", "/carrito", "/admin", "/usuarios", "/registro"]) {
        it(`desde ${ruta} vuelve a su lista de productos`, async () => {
            sesionComo("vendedor@duoc.cl");
            await renderizar(<App />, { ruta });
            await asentar();

            expect(screen.getByRole("heading", { name: "Productos" })).toBeInTheDocument();
        });
    }
});

describe("Cierre de sesion", () => {
    it("al salir de una seccion privada vuelve al login", async () => {
        sesionComo("admin@duoc.cl");
        await renderizar(<App />, { ruta: "/usuarios" });

        fireEvent.click(screen.getByRole("button", { name: "Cerrar sesion" }));
        await asentar();

        expect(screen.getByText("Logeate")).toBeInTheDocument();
    });
});

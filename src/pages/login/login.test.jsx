import { screen, fireEvent } from "@testing-library/react";
import { describe, it, expect } from "vitest";
import { Routes, Route } from "react-router-dom";
import Login from "./login";
import { renderizar, asentar } from "../../test/renderizar";

function dibujarLogin() {
    return renderizar(
        <Routes>
            <Route path="/login" element={<Login />} />
            <Route path="/catalogo" element={<p>Pagina del catalogo</p>} />
            <Route path="/admin" element={<p>Pagina del administrador</p>} />
            <Route path="/panel/productos" element={<p>Pagina del vendedor</p>} />
        </Routes>,
        { ruta: "/login" }
    );
}

function escribir(etiqueta, valor) {
    fireEvent.change(screen.getByLabelText(etiqueta), { target: { value: valor } });
}

async function entrar(correo, contrasena) {
    escribir(/^Correo/, correo);
    escribir(/^Contrasena/, contrasena);
    fireEvent.click(screen.getByRole("button", { name: "Login" }));
    await asentar();
}

describe("Vista Login", () => {
    it("muestra los errores si se envia vacio", async () => {
        await dibujarLogin();
        fireEvent.click(screen.getByRole("button", { name: "Login" }));

        expect(screen.getByText(/Revisa los campos marcados/)).toBeInTheDocument();
        expect(screen.getByText("Ingresa tu correo para continuar.")).toBeInTheDocument();
        expect(screen.getByText("Ingresa una contrasena para continuar.")).toBeInTheDocument();
    });

    it("rechaza un correo de dominio no permitido", async () => {
        await dibujarLogin();
        await entrar("ana@hotmail.com", "1234");

        expect(screen.getByText(/Solo aceptamos correos/)).toBeInTheDocument();
    });

    it("muestra el mensaje del servidor si las credenciales no coinciden", async () => {
        await dibujarLogin();
        await entrar("admin@duoc.cl", "malaclave");

        expect(screen.getByText("Correo o contrasena incorrectos.")).toBeInTheDocument();
        expect(screen.getByRole("button", { name: "Login" })).toBeEnabled();
    });

    const destinos = [
        ["admin@duoc.cl", "admin123", "Pagina del administrador"],
        ["vendedor@duoc.cl", "venta123", "Pagina del vendedor"],
        ["cliente@gmail.com", "cliente1", "Pagina del catalogo"]
    ];

    for (const [correo, clave, pagina] of destinos) {
        it(`${correo} llega a su pagina inicial`, async () => {
            await dibujarLogin();
            await entrar(correo, clave);

            expect(screen.getByText(pagina)).toBeInTheDocument();
        });
    }
});

import { screen, fireEvent } from "@testing-library/react";
import { describe, it, expect } from "vitest";
import Registro from "./registro";
import { renderizar, asentar } from "../../test/renderizar";
import { servidor } from "../../test/apiFalsa";

function escribir(etiqueta, valor) {
    fireEvent.change(screen.getByLabelText(etiqueta), { target: { value: valor } });
}

function llenarFormulario(datos = {}) {
    const valores = {
        nombres: "Ana",
        apellidos: "Perez Soto",
        correo: "ana@gmail.com",
        contrasena: "clave1",
        confirmar: "clave1",
        ...datos
    };
    escribir("Nombres", valores.nombres);
    escribir("Apellidos", valores.apellidos);
    escribir(/^Correo/, valores.correo);
    escribir(/^Contrasena/, valores.contrasena);
    escribir("Vuelva a escribir la contrasena", valores.confirmar);
}

async function enviar() {
    fireEvent.click(screen.getByRole("button", { name: "Registrate" }));
    await asentar();
}

describe("Vista Registro", async () => {
    it("muestra los errores si se envia vacio", async () => {
        await renderizar(<Registro />);
        await enviar();

        expect(screen.getByText("Ingresa tu nombre para continuar.")).toBeInTheDocument();
        expect(screen.getByText("Ingresa tus apellidos para continuar.")).toBeInTheDocument();
        expect(screen.getByText("Ingresa tu correo para continuar.")).toBeInTheDocument();
    });

    it("avisa si las contrasenas no coinciden", async () => {
        await renderizar(<Registro />);
        llenarFormulario({ confirmar: "otra1" });
        await enviar();

        expect(screen.getByText("Las contrasenas no coinciden.")).toBeInTheDocument();
    });

    it("no permite registrar un correo que ya existe", async () => {
        await renderizar(<Registro />);
        llenarFormulario({ correo: "admin@duoc.cl" });
        await enviar();

        expect(
            screen.getByText("Ya existe una cuenta registrada con ese correo.")
        ).toBeInTheDocument();
    });

    it("con datos correctos crea la cuenta y limpia el formulario", async () => {
        await renderizar(<Registro />);
        llenarFormulario();
        await enviar();

        expect(screen.getByText(/Cuenta creada correctamente, Ana/)).toBeInTheDocument();
        expect(screen.getByLabelText("Nombres")).toHaveValue("");

        expect(servidor.usuarios.at(-1)).toMatchObject({
            correo: "ana@gmail.com",
            nombre: "Ana Perez Soto",
            rol: "CLIENTE"
        });
    });
});

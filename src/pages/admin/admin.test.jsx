import { screen, fireEvent, within } from "@testing-library/react";
import { describe, it, expect, vi, afterEach } from "vitest";
import App from "../../App";
import { renderizar, asentar } from "../../test/renderizar";
import { servidor, sesionComo } from "../../test/apiFalsa";

async function abrirPanel() {
    sesionComo("admin@duoc.cl");
    return renderizar(<App />, { ruta: "/admin" });
}

function escribir(etiqueta, valor) {
    fireEvent.change(screen.getByLabelText(etiqueta), { target: { value: valor } });
}

function filaDe(nombre) {
    return screen.getByText(nombre).closest("tr");
}

async function pulsar(nombre, dentroDe = screen) {
    fireEvent.click(dentroDe.getByRole("button", { name: nombre }));
    await asentar();
}

function llenar(codigo) {
    escribir(/^Codigo/, codigo);
    escribir(/^Nombre/, "Peras");
    escribir("Categoria", "frutas");
    escribir(/^Formato/, "kilo");
    escribir(/^PrecioEn pesos/, "1500");
    escribir(/^Stock/, "30");
}

afterEach(() => {
    vi.restoreAllMocks();
});

describe("Panel de administracion", () => {
    it("el administrador ve el panel con los 8 productos", async () => {
        await abrirPanel();

        expect(screen.getByText("Panel de administracion")).toBeInTheDocument();
        expect(screen.getByText("Productos del catalogo (8)")).toBeInTheDocument();
    });

    it("su menu incluye las secciones de gestion", async () => {
        await abrirPanel();

        for (const nombre of ["Admin", "Productos", "Ordenes", "Usuarios"]) {
            expect(screen.getByRole("link", { name: nombre })).toBeInTheDocument();
        }
    });
});

describe("Agregar producto", () => {
    it("muestra los errores si se envia vacio y no llama al servidor", async () => {
        await abrirPanel();
        await pulsar("Agregar producto");

        expect(screen.getByText(/Revisa los campos marcados/)).toBeInTheDocument();
        expect(screen.getByText("Ingresa el codigo del producto.")).toBeInTheDocument();
        expect(servidor.llamadas.some((l) => l.metodo === "POST" && l.ruta === "/productos")).toBe(
            false
        );
    });

    it("agrega un producto valido y aparece en el catalogo", async () => {
        await abrirPanel();
        llenar("fr004");
        await pulsar("Agregar producto");

        expect(screen.getByText("Peras se agrego al catalogo.")).toBeInTheDocument();
        expect(screen.getByText("Productos del catalogo (9)")).toBeInTheDocument();
        expect(servidor.productos).toHaveLength(9);

        fireEvent.click(screen.getByRole("link", { name: "Catalogo" }));
        expect(screen.getByText("9 productos")).toBeInTheDocument();
        expect(screen.getByAltText("Peras")).toHaveAttribute("src", "/img/logo.png");
    });

    it("muestra el error del servidor si el codigo ya existe", async () => {
        await abrirPanel();
        llenar("FR001");
        await pulsar("Agregar producto");

        expect(screen.getByText(/Ya existe un producto con el codigo FR001/)).toBeInTheDocument();
        expect(screen.getByText("Productos del catalogo (8)")).toBeInTheDocument();
    });
});

describe("Editar producto", () => {
    it("carga el formulario y guarda los cambios", async () => {
        await abrirPanel();
        await pulsar("Editar", within(filaDe("Manzanas Fuji")));

        expect(screen.getByLabelText(/^Nombre/)).toHaveValue("Manzanas Fuji");
        escribir(/^Stock/, "99");
        await pulsar("Guardar cambios");

        expect(screen.getByText("Se guardaron los cambios de Manzanas Fuji.")).toBeInTheDocument();
        expect(servidor.productos[0].stock).toBe(99);
        expect(servidor.productos).toHaveLength(8);
    });

    it("cancelar limpia el formulario sin guardar", async () => {
        await abrirPanel();
        await pulsar("Editar", within(filaDe("Manzanas Fuji")));
        await pulsar("Cancelar");

        expect(screen.getByLabelText(/^Nombre/)).toHaveValue("");
        expect(screen.getByRole("button", { name: "Agregar producto" })).toBeInTheDocument();
    });
});

describe("Cambiar precio", () => {
    it("guarda el precio nuevo y lo refleja en el carrito", async () => {
        localStorage.setItem(
            "huertohogar.carrito",
            JSON.stringify([
                { codigo: "FR001", nombre: "Manzanas Fuji", precio: 1200, stock: 150, cantidad: 2 }
            ])
        );
        await abrirPanel();

        const fila = filaDe("Manzanas Fuji");
        fireEvent.change(within(fila).getByLabelText("Precio de Manzanas Fuji"), {
            target: { value: "1500" }
        });
        await pulsar("Guardar", within(fila));

        expect(screen.getByText(/El precio de Manzanas Fuji ahora es .*1\.500/)).toBeInTheDocument();
        expect(servidor.productos[0].precio).toBe(1500);
        expect(JSON.parse(localStorage.getItem("huertohogar.carrito"))[0].precio).toBe(1500);
    });

    it("no permite guardar un precio invalido", async () => {
        await abrirPanel();
        const fila = filaDe("Manzanas Fuji");

        fireEvent.change(within(fila).getByLabelText("Precio de Manzanas Fuji"), {
            target: { value: "0" }
        });

        expect(within(fila).getByText(/valor de 1 o mas/)).toBeInTheDocument();
        expect(within(fila).getByRole("button", { name: "Guardar" })).toBeDisabled();
    });
});

describe("Eliminar producto", () => {
    it("pide confirmacion y lo quita del catalogo y del carrito", async () => {
        vi.spyOn(window, "confirm").mockReturnValue(true);
        localStorage.setItem(
            "huertohogar.carrito",
            JSON.stringify([{ codigo: "FR001", nombre: "Manzanas Fuji", precio: 1200, cantidad: 1 }])
        );
        await abrirPanel();

        await pulsar("Eliminar", within(filaDe("Manzanas Fuji")));

        expect(window.confirm).toHaveBeenCalled();
        expect(screen.getByText("Manzanas Fuji se elimino del catalogo.")).toBeInTheDocument();
        expect(screen.getByText("Productos del catalogo (7)")).toBeInTheDocument();
        expect(JSON.parse(localStorage.getItem("huertohogar.carrito"))).toEqual([]);
    });

    it("si se cancela la confirmacion no elimina nada", async () => {
        vi.spyOn(window, "confirm").mockReturnValue(false);
        await abrirPanel();

        await pulsar("Eliminar", within(filaDe("Manzanas Fuji")));
        expect(screen.getByText("Productos del catalogo (8)")).toBeInTheDocument();
    });
});

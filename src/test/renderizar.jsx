import { render, act } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { SesionProvider } from "../auth/SesionContext";
import { CarritoProvider } from "../contexto/CarritoContext";
import { ProductosProvider } from "../contexto/ProductosContext";

export async function asentar() {
    await act(async () => {
        await new Promise((resolver) => setTimeout(resolver, 0));
    });
}

export async function renderizar(componente, { ruta = "/" } = {}) {
    const resultado = render(
        <MemoryRouter initialEntries={[ruta]}>
            <SesionProvider>
                <ProductosProvider>
                    <CarritoProvider>{componente}</CarritoProvider>
                </ProductosProvider>
            </SesionProvider>
        </MemoryRouter>
    );
    await asentar();
    return resultado;
}

import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { BrowserRouter } from "react-router-dom";

import "bootstrap/dist/css/bootstrap.min.css";
import "./index.css";

import App from "./App";
import { CarritoProvider } from "./contexto/CarritoContext";
import { SesionProvider } from "./auth/SesionContext";
import { ProductosProvider } from "./contexto/ProductosContext";

createRoot(document.getElementById("root")).render(
    <StrictMode>
        <BrowserRouter>
            <SesionProvider>
                <ProductosProvider>
                    <CarritoProvider>
                        <App />
                    </CarritoProvider>
                </ProductosProvider>
            </SesionProvider>
        </BrowserRouter>
    </StrictMode>
);

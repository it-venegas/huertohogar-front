import { request } from "./client";

export function crearBoleta(items) {
    return request("/boletas", "POST", { items });
}

export function getBoletas() {
    return request("/boletas");
}

export function getBoleta(id) {
    return request(`/boletas/${encodeURIComponent(id)}`);
}

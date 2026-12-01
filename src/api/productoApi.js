import { request } from "./client";

export function getProductos() {
    return request("/productos");
}

export function getProducto(id) {
    return request(`/productos/${encodeURIComponent(id)}`);
}

export function crearProducto(producto) {
    return request("/productos", "POST", producto);
}

export function actualizarProducto(id, producto) {
    return request(`/productos/${id}`, "PUT", producto);
}

export function deleteProducto(id) {
    return request(`/productos/${id}`, "DELETE");
}

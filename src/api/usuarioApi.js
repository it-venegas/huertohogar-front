import { request } from "./client";

export function getUsuarios() {
    return request("/usuarios");
}

export function crearUsuario(usuario) {
    return request("/usuarios", "POST", usuario);
}

export function actualizarUsuario(id, usuario) {
    return request(`/usuarios/${id}`, "PUT", usuario);
}

export function deleteUsuario(id) {
    return request(`/usuarios/${id}`, "DELETE");
}

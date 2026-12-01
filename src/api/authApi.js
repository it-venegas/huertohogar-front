import { request, renovarSesion } from "./client";
import { guardarToken } from "../auth/auth";

export async function login(correo, contrasena) {
    const sesion = await request("/auth/login", "POST", { correo, contrasena });
    guardarToken(sesion.token);
    return sesion.usuario;
}

export async function recuperarSesion() {
    const sesion = await renovarSesion();
    return sesion.usuario;
}

export function registro(datos) {
    return request("/auth/registro", "POST", datos);
}

export async function cerrarSesion() {
    try {
        await request("/auth/logout", "POST");
    } finally {
        guardarToken(null);
    }
}

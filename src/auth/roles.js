export const ROLES = {
    ADMIN: "ADMINISTRADOR",
    VENDEDOR: "VENDEDOR",
    CLIENTE: "CLIENTE"
};

export const NOMBRE_ROL = {
    ADMINISTRADOR: "Administrador",
    VENDEDOR: "Vendedor",
    CLIENTE: "Cliente"
};

export function rutaInicial(rol) {
    if (rol === ROLES.ADMIN) {
        return "/admin";
    }
    if (rol === ROLES.VENDEDOR) {
        return "/panel/productos";
    }
    return "/catalogo";
}

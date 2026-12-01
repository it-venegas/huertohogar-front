export const DOMINIOS_PERMITIDOS = ["@duoc.cl", "@profesor.duoc.cl", "@gmail.com"];

export function validarTexto(valor, etiqueta, largoMaximo) {
    const texto = String(valor ?? "").trim();

    if (texto === "") {
        return `Ingresa ${etiqueta} para continuar.`;
    }
    if (texto.length > largoMaximo) {
        return `${etiqueta} no puede superar los ${largoMaximo} caracteres.`;
    }
    return null;
}

export function validarCorreo(valor) {
    const texto = String(valor ?? "")
        .trim()
        .toLowerCase();

    if (texto === "") {
        return "Ingresa tu correo para continuar.";
    }
    if (texto.length > 100) {
        return "El correo no puede superar los 100 caracteres.";
    }
    if (!texto.includes("@") || texto.includes(" ")) {
        return "Escribe un correo valido, por ejemplo nombre@gmail.com.";
    }

    const permitido = DOMINIOS_PERMITIDOS.some((dominio) => texto.endsWith(dominio));
    if (!permitido) {
        return `Solo aceptamos correos ${DOMINIOS_PERMITIDOS.join(", ")}.`;
    }
    return null;
}

export function validarContrasena(valor) {
    const texto = String(valor ?? "");

    if (texto === "") {
        return "Ingresa una contrasena para continuar.";
    }
    if (texto.length < 4 || texto.length > 10) {
        return "La contrasena debe tener entre 4 y 10 caracteres.";
    }
    return null;
}

export function validarConfirmacion(valor, contrasena) {
    const texto = String(valor ?? "");

    if (texto === "") {
        return "Repite la contrasena para continuar.";
    }
    if (texto !== contrasena) {
        return "Las contrasenas no coinciden.";
    }
    return null;
}

export function validarFormulario(valores, reglas) {
    const errores = {};

    Object.keys(reglas).forEach((campo) => {
        const mensaje = reglas[campo](valores[campo], valores);
        if (mensaje) {
            errores[campo] = mensaje;
        }
    });

    return errores;
}

export function formatearPrecio(valor) {
    return new Intl.NumberFormat("es-CL", {
        style: "currency",
        currency: "CLP",
        maximumFractionDigits: 0
    }).format(valor);
}

export function validarCodigo(valor) {
    const texto = String(valor ?? "").trim();

    if (texto === "") {
        return "Ingresa el codigo del producto.";
    }
    if (!/^[A-Za-z0-9]+$/.test(texto)) {
        return "El codigo solo puede tener letras y numeros, sin espacios.";
    }
    if (texto.length > 10) {
        return "El codigo no puede superar los 10 caracteres.";
    }
    return null;
}

export function validarEntero(valor, etiqueta, minimo) {
    const texto = String(valor ?? "").trim();

    if (texto === "") {
        return `Ingresa ${etiqueta}.`;
    }

    const numero = Number(texto);
    if (!Number.isInteger(numero)) {
        return `Escribe ${etiqueta} como un numero entero, sin puntos ni decimales.`;
    }
    if (numero < minimo) {
        return `Escribe ${etiqueta} con un valor de ${minimo} o mas.`;
    }
    return null;
}

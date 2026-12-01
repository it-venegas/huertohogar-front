import { PRODUCTOS } from "../datos/productos";

const CUENTAS = [
    { id: 1, nombre: "Isabel Torres", correo: "admin@duoc.cl", clave: "admin123", rol: "ADMINISTRADOR" },
    { id: 2, nombre: "Francisca Silva", correo: "vendedor@duoc.cl", clave: "venta123", rol: "VENDEDOR" },
    { id: 3, nombre: "Josefa Munoz", correo: "cliente@gmail.com", clave: "cliente1", rol: "CLIENTE" }
];

export let servidor;

const publico = ({ clave, ...usuario }) => usuario;

export function reiniciarServidor() {
    servidor = {
        usuarios: CUENTAS.map((u) => ({ ...u })),
        productos: PRODUCTOS.map((p, i) => ({ id: i + 1, ...p })),
        boletas: [],
        cookie: null,
        token: null,
        numeroToken: 0,
        llamadas: [],
        apagado: false
    };
    globalThis.fetch = atender;
}

export function sesionComo(correo) {
    servidor.cookie = servidor.usuarios.find((u) => u.correo === correo);
}

function responder(status, datos) {
    return {
        status,
        ok: status >= 200 && status < 300,
        json: async () => {
            if (datos === undefined) {
                throw new Error("sin cuerpo");
            }
            return structuredClone(datos);
        }
    };
}

const fallo = (status, mensaje) => responder(status, { mensaje });

function abrirSesion(usuario) {
    servidor.cookie = usuario;
    servidor.numeroToken += 1;
    servidor.token = `token-${servidor.numeroToken}`;
    return responder(200, { token: servidor.token, expiraEnSegundos: 900, usuario: publico(usuario) });
}

async function atender(url, { method = "GET", headers = {}, body, credentials } = {}) {
    if (servidor.apagado) {
        throw new TypeError("Failed to fetch");
    }

    const ruta = url.replace(/^.*\/api\/v1/, "");
    const datos = body ? JSON.parse(body) : undefined;
    servidor.llamadas.push({ metodo: method, ruta, url, headers, datos, credentials });

    if (ruta === "/auth/login") {
        const usuario = servidor.usuarios.find(
            (u) => u.correo === datos.correo.toLowerCase() && u.clave === datos.contrasena
        );
        return usuario ? abrirSesion(usuario) : fallo(401, "Correo o contrasena incorrectos.");
    }
    if (ruta === "/auth/refresh") {
        return servidor.cookie
            ? abrirSesion(servidor.cookie)
            : fallo(401, "Tu sesion vencio. Inicia sesion otra vez.");
    }
    if (ruta === "/auth/logout") {
        servidor.cookie = null;
        servidor.token = null;
        return responder(204);
    }
    if (ruta === "/auth/registro") {
        const correo = datos.correo.toLowerCase();
        if (servidor.usuarios.some((u) => u.correo === correo)) {
            return fallo(409, "Ya existe una cuenta registrada con ese correo.");
        }
        const nuevo = {
            id: servidor.usuarios.length + 1,
            nombre: datos.nombre,
            correo,
            clave: datos.contrasena,
            rol: "CLIENTE"
        };
        servidor.usuarios.push(nuevo);
        return responder(201, publico(nuevo));
    }

    let usuario = null;
    if (headers.Authorization) {
        if (headers.Authorization !== `Bearer ${servidor.token}`) {
            return fallo(401, "Debes iniciar sesion.");
        }
        usuario = servidor.cookie;
    }
    const exigir = (...roles) => {
        if (!usuario) {
            return fallo(401, "Debes iniciar sesion.");
        }
        return roles.includes(usuario.rol) ? null : fallo(403, "No tienes permiso para esta accion.");
    };
    const [, recurso, idTexto] = ruta.split("/");
    const id = Number(idTexto);

    if (recurso === "productos") {
        const producto = servidor.productos.find((p) => p.id === id);
        if (method === "GET") {
            if (!idTexto) {
                return responder(200, servidor.productos);
            }
            return producto ? responder(200, producto) : fallo(404, "No existe un producto.");
        }
        const negado = exigir("ADMINISTRADOR");
        if (negado) {
            return negado;
        }
        if (method === "DELETE") {
            servidor.productos = servidor.productos.filter((p) => p.id !== id);
            return responder(204);
        }
        const codigo = datos.codigo.toUpperCase();
        if (servidor.productos.some((p) => p.codigo === codigo && p.id !== id)) {
            return fallo(409, `Ya existe un producto con el codigo ${codigo}.`);
        }
        const guardado = {
            ...datos,
            codigo,
            imagen: datos.imagen || "/img/logo.png",
            id: method === "POST" ? Math.max(0, ...servidor.productos.map((p) => p.id)) + 1 : id
        };
        if (method === "POST") {
            servidor.productos.push(guardado);
            return responder(201, guardado);
        }
        servidor.productos = servidor.productos.map((p) => (p.id === id ? guardado : p));
        return responder(200, guardado);
    }

    if (recurso === "boletas") {
        if (method === "POST") {
            const negado = exigir("CLIENTE", "ADMINISTRADOR");
            if (negado) {
                return negado;
            }
            const detalles = [];
            for (const item of datos.items) {
                const p = servidor.productos.find((x) => x.codigo === item.codigo);
                if (item.cantidad > p.stock) {
                    return fallo(409, `No hay stock suficiente de ${p.nombre}. Quedan ${p.stock}.`);
                }
                detalles.push({
                    codigo: p.codigo,
                    nombre: p.nombre,
                    precioUnitario: p.precio,
                    cantidad: item.cantidad,
                    subtotal: p.precio * item.cantidad
                });
            }
            detalles.forEach((d) => {
                servidor.productos.find((p) => p.codigo === d.codigo).stock -= d.cantidad;
            });
            const subtotal = detalles.reduce((suma, d) => suma + d.subtotal, 0);
            const envio = subtotal >= 20000 ? 0 : 2000;
            const boleta = {
                id: servidor.boletas.length + 1,
                fecha: "2026-12-01T14:30:00",
                cliente: usuario.nombre,
                correo: usuario.correo,
                subtotal,
                envio,
                total: subtotal + envio,
                detalles
            };
            servidor.boletas.push(boleta);
            return responder(201, boleta);
        }
        const negado = exigir("ADMINISTRADOR", "VENDEDOR");
        if (negado) {
            return negado;
        }
        if (!idTexto) {
            return responder(200, servidor.boletas);
        }
        const boleta = servidor.boletas.find((b) => b.id === id);
        return boleta ? responder(200, boleta) : fallo(404, `No existe la boleta ${id}.`);
    }

    if (recurso === "usuarios") {
        const negado = exigir("ADMINISTRADOR");
        if (negado) {
            return negado;
        }
        if (method === "GET") {
            return responder(200, servidor.usuarios.map(publico));
        }
        if (method === "DELETE") {
            servidor.usuarios = servidor.usuarios.filter((u) => u.id !== id);
            return responder(204);
        }
        const { contrasena, ...resto } = datos;
        if (method === "POST") {
            const nuevo = { ...resto, clave: contrasena, id: servidor.usuarios.length + 1 };
            servidor.usuarios.push(nuevo);
            return responder(201, publico(nuevo));
        }
        const existente = servidor.usuarios.find((u) => u.id === id);
        Object.assign(existente, resto, contrasena ? { clave: contrasena } : {});
        return responder(200, publico(existente));
    }

    return fallo(404, "Ruta desconocida.");
}

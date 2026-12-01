import { getToken, guardarToken } from "../auth/auth";

const RAIZ = import.meta.env.VITE_API_URL || "http://localhost:8080/api";

export const URL_BASE = `${RAIZ}/v1`;

let renovacionEnCurso = null;
let alPerderSesion = () => {};

export class ErrorApi extends Error {
    constructor(mensaje, estado = 0, errores = {}) {
        super(mensaje);
        this.name = "ErrorApi";
        this.estado = estado;
        this.errores = errores;
    }
}

export function configurarPerdidaDeSesion(funcion) {
    alPerderSesion = funcion;
}

async function enviar(ruta, metodo = "GET", cuerpo, conToken = true) {
    const cabeceras = {};
    if (cuerpo !== undefined) {
        cabeceras["Content-Type"] = "application/json";
    }
    const token = getToken();
    if (conToken && token) {
        cabeceras.Authorization = `Bearer ${token}`;
    }

    try {
        return await fetch(`${URL_BASE}${ruta}`, {
            method: metodo,
            headers: cabeceras,
            body: cuerpo === undefined ? undefined : JSON.stringify(cuerpo),
            credentials: "include"
        });
    } catch {
        throw new ErrorApi(
            "No se pudo conectar con el servidor. Revisa que el backend este encendido."
        );
    }
}

async function leer(respuesta) {
    if (respuesta.status === 204) {
        return null;
    }
    const datos = await respuesta.json().catch(() => null);

    if (!respuesta.ok) {
        const detalle = Object.values(datos?.errores ?? {}).join(" ");
        const mensaje =
            datos?.mensaje ?? `El servidor respondio con el error ${respuesta.status}.`;
        throw new ErrorApi(
            detalle ? `${mensaje} ${detalle}` : mensaje,
            respuesta.status,
            datos?.errores ?? {}
        );
    }
    return datos;
}

export function renovarSesion() {
    if (!renovacionEnCurso) {
        renovacionEnCurso = enviar("/auth/refresh", "POST", undefined, false)
            .then(leer)
            .then((sesion) => {
                guardarToken(sesion.token);
                return sesion;
            })
            .catch((error) => {
                guardarToken(null);
                throw error;
            })
            .finally(() => {
                renovacionEnCurso = null;
            });
    }
    return renovacionEnCurso;
}

export async function request(ruta, metodo = "GET", cuerpo) {
    const esAutenticacion = ruta.startsWith("/auth/");
    const teniaToken = Boolean(getToken());
    let respuesta = await enviar(ruta, metodo, cuerpo, !esAutenticacion);

    if (respuesta.status === 401 && !esAutenticacion && teniaToken) {
        try {
            await renovarSesion();
        } catch (error) {
            if (error.estado !== 401) {
                throw error;
            }
            alPerderSesion();
        }
        respuesta = await enviar(ruta, metodo, cuerpo);
    }

    return leer(respuesta);
}

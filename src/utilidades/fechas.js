export function formatearFecha(texto) {
    return new Date(texto).toLocaleString("es-CL", {
        dateStyle: "short",
        timeStyle: "short"
    });
}

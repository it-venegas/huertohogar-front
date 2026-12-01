# Huerto Hogar - Frontend

Tienda en línea desarrollada con React 18, Vite, React Router y Bootstrap para DSY1104 (Duoc UC).
Consume la API REST del repositorio del backend.

## Requisitos

- Node.js 18 o superior
- Backend en ejecución en `http://localhost:8080`

## Ejecución

```bash
npm install
npm run dev
```

La aplicación queda en `http://localhost:5173`. Usa `localhost` y no `127.0.0.1`, para que la cookie de sesión funcione.

La dirección del backend se configura con `VITE_API_URL` en `.env.development` y `.env.production`.

## Comandos

| Comando | Acción |
|---|---|
| `npm run build` | Genera la versión de producción en `dist/` |
| `npm run test:run` | Ejecuta las pruebas |
| `npm run coverage` | Ejecuta las pruebas con cobertura |

## Roles

| Sección | Visitante | Cliente | Vendedor | Administrador |
|---|---|---|---|---|
| Tienda y carrito | Sí | Sí | No | Sí |
| Comprar | Pide iniciar sesión | Sí | No | Sí |
| Productos y órdenes (consulta) | No | No | Sí | Sí |
| Gestión de productos y usuarios | No | No | No | Sí |

## Sesión

El token de acceso se guarda solo en memoria y se renueva con una cookie `HttpOnly`, por lo que la sesión se mantiene al recargar la página.

## Estructura de `src`

`api`, `auth`, `components`, `pages`, `contexto`, `datos`, `utilidades` y `test`.

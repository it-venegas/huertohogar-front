import { Navigate } from "react-router-dom";
import { useSesion } from "../../auth/SesionContext";
import { NOMBRE_ROL } from "../../auth/roles";

function RutaProtegida({ roles, children }) {
    const { usuario } = useSesion();

    if (!usuario) {
        return <Navigate to="/login" replace />;
    }

    if (!roles.includes(usuario.rol)) {
        return (
            <main className="container mt-5">
                <div className="alert alert-warning">
                    No tienes acceso a esta seccion. Tu perfil es {NOMBRE_ROL[usuario.rol]}.
                </div>
            </main>
        );
    }

    return children;
}

export default RutaProtegida;

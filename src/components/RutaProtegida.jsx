import { Navigate, useLocation } from 'react-router-dom'
import { useAuth } from '../context/AuthContext.jsx'

/**
 * Guardia de navegación (Route Guard). Solo deja pasar a quien tenga sesión activa;
 * cualquier otro intento —incluso escribiendo la URL a mano— se redirige al Login.
 */
export default function RutaProtegida({ children }) {
  const { autenticado } = useAuth()
  const ubicacion = useLocation()

  if (!autenticado) {
    return <Navigate to="/login" replace state={{ motivo: 'protegida', desde: ubicacion.pathname }} />
  }
  return children
}

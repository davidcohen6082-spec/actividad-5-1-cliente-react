import { Navigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext.jsx'

/** Ruta solo para visitantes (Login): si ya hay sesión, manda directo al tablero. */
export default function RutaPublica({ children }) {
  const { autenticado } = useAuth()
  return autenticado ? <Navigate to="/" replace /> : children
}

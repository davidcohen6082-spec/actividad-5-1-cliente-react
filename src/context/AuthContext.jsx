import { createContext, useCallback, useContext, useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { login, logout } from '../services/authApi.js'
import { registrarAlExpirar } from '../services/http.js'
import { sesion } from '../services/sesion.js'

const AuthContext = createContext(null)

/** Estado global de la sesión: quién está autenticado y las acciones de login / logout. */
export function AuthProvider({ children }) {
  const navigate = useNavigate()
  // Al recargar la página se restaura desde sessionStorage; si falta el token, arranca sin sesión.
  const [usuario, setUsuario] = useState(() => (sesion.activa() ? sesion.usuario() : null))
  const [bienvenida, setBienvenida] = useState(null)

  // Cuando el interceptor detecta 401/403 ya limpió el almacenamiento: aquí se limpia el estado y se redirige.
  useEffect(() => {
    registrarAlExpirar(() => {
      setUsuario(null)
      setBienvenida(null)
      navigate('/login', { replace: true })
    })
    return () => registrarAlExpirar(null)
  }, [navigate])

  const iniciarSesion = useCallback(async (nombreUsuario, password) => {
    const administrador = await login(nombreUsuario, password)
    sesion.limpiarMensaje()
    setUsuario(administrador)
    setBienvenida(administrador.nombre_completo)
    return administrador
  }, [])

  const cerrarSesion = useCallback(async () => {
    await logout()
    setUsuario(null)
    setBienvenida(null)
    navigate('/login', { replace: true }) // replace: el botón "Atrás" no regresa al tablero
  }, [navigate])

  // Se recalcula en cada render (sin useMemo) para que, al navegar, se vuelva a comprobar que el token SIGUE en
  // sessionStorage: si se borra a mano desde DevTools, el guardia bloquea el acceso en la siguiente navegación.
  const valor = {
    usuario,
    autenticado: Boolean(usuario) && sesion.activa(),
    bienvenida,
    descartarBienvenida: () => setBienvenida(null),
    iniciarSesion,
    cerrarSesion,
  }

  return <AuthContext.Provider value={valor}>{children}</AuthContext.Provider>
}

export function useAuth() {
  const contexto = useContext(AuthContext)
  if (!contexto) throw new Error('useAuth debe usarse dentro de <AuthProvider>.')
  return contexto
}

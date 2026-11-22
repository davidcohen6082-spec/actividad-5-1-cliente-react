import { useEffect, useState } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext.jsx'
import { sesion } from '../services/sesion.js'

/** Pantalla de inicio de sesión: POST /admin/login con usuario y contraseña. */
export default function LoginPage() {
  const { iniciarSesion } = useAuth()
  const navigate = useNavigate()
  const ubicacion = useLocation()

  const [usuario, setUsuario] = useState('')
  const [password, setPassword] = useState('')
  const [enviando, setEnviando] = useState(false)
  const [error, setError] = useState(null)

  // Aviso informativo: sesión expirada (401/403), logout correcto o acceso a ruta protegida sin sesión.
  const [aviso] = useState(() => sesion.mensaje() || (ubicacion.state?.motivo === 'protegida' ? 'Debes iniciar sesión para acceder a esa sección.' : null))
  useEffect(() => {
    sesion.limpiarMensaje() // se muestra una sola vez
  }, [])

  const enviar = async (e) => {
    e.preventDefault()
    setError(null)
    setEnviando(true)
    try {
      await iniciarSesion(usuario.trim(), password)
      navigate('/', { replace: true }) // al tablero principal
    } catch (err) {
      setError(err)
      setEnviando(false)
    }
  }

  return (
    <section className="login">
      <form className="login-card" onSubmit={enviar} noValidate>
        <h1>Iniciar sesión</h1>
        <p className="subtitulo">Panel administrativo · Bancos de Ropa</p>

        {aviso && (
          <div className="aviso info" role="status">
            {aviso}
          </div>
        )}
        {error && (
          <div className="aviso error" role="alert">
            {error.message}
          </div>
        )}

        <label htmlFor="usuario">Usuario</label>
        <input id="usuario" name="usuario" type="text" autoComplete="username" value={usuario} onChange={(e) => setUsuario(e.target.value)} required autoFocus />

        <label htmlFor="password">Contraseña</label>
        <input id="password" name="password" type="password" autoComplete="current-password" value={password} onChange={(e) => setPassword(e.target.value)} required />

        <button type="submit" className="boton" disabled={enviando || !usuario.trim() || !password}>
          {enviando ? 'Verificando…' : 'Entrar'}
        </button>
      </form>
    </section>
  )
}

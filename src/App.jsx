import { Link, Route, Routes } from 'react-router-dom'
import RutaProtegida from './components/RutaProtegida.jsx'
import RutaPublica from './components/RutaPublica.jsx'
import { useAuth } from './context/AuthContext.jsx'
import CatalogoPage from './pages/CatalogoPage.jsx'
import DetallePage from './pages/DetallePage.jsx'
import LoginPage from './pages/LoginPage.jsx'
import { API_URL } from './services/recursosApi.js'

export default function App() {
  const { autenticado, usuario, cerrarSesion } = useAuth()

  return (
    <div className="app">
      <header className="topbar">
        <Link to="/" className="brand">
          Panel administrativo · Bancos de Ropa
        </Link>
        <div className="topbar-derecha">
          <span className="api-url" title="URL base de la API">
            API: {API_URL}
          </span>
          {autenticado && (
            <>
              <span className="usuario-activo" title={`Usuario: ${usuario.usuario}`}>
                👤 {usuario.nombre_completo} · Nivel {usuario.nivel}
              </span>
              <button type="button" className="boton secundario pequeno" onClick={cerrarSesion}>
                Cerrar sesión
              </button>
            </>
          )}
        </div>
      </header>

      <main className="contenido">
        <Routes>
          <Route path="/login" element={<RutaPublica><LoginPage /></RutaPublica>} />
          <Route path="/" element={<RutaProtegida><CatalogoPage /></RutaProtegida>} />
          <Route path="/recursos/:id" element={<RutaProtegida><DetallePage /></RutaProtegida>} />
          <Route
            path="*"
            element={
              <div className="estado">
                <h2>Página no encontrada</h2>
                <Link to="/" className="boton">
                  Volver al tablero
                </Link>
              </div>
            }
          />
        </Routes>
      </main>

      <footer className="pie">Actividad 5.2 · Equipo 9 · Autenticación con token Sanctum, interceptores y guardias de ruta</footer>
    </div>
  )
}

import { Link, Route, Routes } from 'react-router-dom'
import CatalogoPage from './pages/CatalogoPage.jsx'
import DetallePage from './pages/DetallePage.jsx'
import { API_URL } from './services/recursosApi.js'

export default function App() {
  return (
    <div className="app">
      <header className="topbar">
        <Link to="/" className="brand">
          Panel administrativo · Bancos de Ropa
        </Link>
        <span className="api-url" title="URL base de la API">
          API: {API_URL}
        </span>
      </header>

      <main className="contenido">
        <Routes>
          <Route path="/" element={<CatalogoPage />} />
          <Route path="/recursos/:id" element={<DetallePage />} />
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

      <footer className="pie">Actividad 5.1 · Equipo 9 · Cliente HttpClient (Axios) con React</footer>
    </div>
  )
}

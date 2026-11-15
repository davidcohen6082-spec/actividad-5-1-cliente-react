import { Link } from 'react-router-dom'

const TITULOS = {
  red: 'Sin conexión con la API',
  timeout: 'La API no responde',
  servidor: 'Error del servidor (500)',
  'no-encontrado': 'Recurso no encontrado (404)',
  http: 'La API devolvió un error',
}

/** Vista de contingencia: API caída, lenta, 404 o 500. Ofrece reintentar. */
export default function EstadoError({ error, onReintentar, volver = false }) {
  return (
    <div className="estado estado-error" role="alert">
      <h2>{TITULOS[error?.tipo] ?? 'Ocurrió un problema'}</h2>
      <p>{error?.message ?? 'Error desconocido.'}</p>
      <div className="acciones">
        {onReintentar && (
          <button type="button" className="boton" onClick={onReintentar}>
            Reintentar
          </button>
        )}
        {volver && (
          <Link to="/" className="boton secundario">
            Volver al tablero
          </Link>
        )}
      </div>
    </div>
  )
}

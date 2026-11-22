import { useCallback, useEffect, useState } from 'react'
import EstadoError from '../components/EstadoError.jsx'
import Paginacion from '../components/Paginacion.jsx'
import RecursoCard from '../components/RecursoCard.jsx'
import Spinner from '../components/Spinner.jsx'
import { useAuth } from '../context/AuthContext.jsx'
import { getRecursos } from '../services/recursosApi.js'

const POR_PAGINA = 8

/** Tablero principal: consume GET /admin/recursos y lo muestra como cuadrícula de tarjetas. */
export default function CatalogoPage() {
  const { bienvenida, descartarBienvenida } = useAuth()
  const [recursos, setRecursos] = useState([])
  const [meta, setMeta] = useState(null)
  const [cargando, setCargando] = useState(true)
  const [error, setError] = useState(null)

  const [pagina, setPagina] = useState(1)
  const [estado, setEstado] = useState('')
  const [buscar, setBuscar] = useState('')
  const [consulta, setConsulta] = useState('') // texto aplicado al pulsar «Buscar»
  const [intento, setIntento] = useState(0) // cambia al pulsar «Reintentar» / «Recargar»

  useEffect(() => {
    const controlador = new AbortController()
    setCargando(true)
    setError(null)

    getRecursos({ page: pagina, per_page: POR_PAGINA, estado, buscar: consulta }, { signal: controlador.signal })
      .then(({ items, meta: m }) => {
        setRecursos(items)
        setMeta(m)
        setCargando(false)
      })
      .catch((err) => {
        if (err.tipo === 'cancelado') return // se canceló porque cambió el filtro: no es un error
        setError(err)
        setCargando(false)
      })

    return () => controlador.abort()
  }, [pagina, estado, consulta, intento])

  // El mensaje de bienvenida se oculta solo a los 8 segundos.
  useEffect(() => {
    if (!bienvenida) return undefined
    const temporizador = setTimeout(descartarBienvenida, 8000)
    return () => clearTimeout(temporizador)
  }, [bienvenida, descartarBienvenida])

  const recargar = useCallback(() => setIntento((n) => n + 1), [])

  const aplicarBusqueda = (e) => {
    e.preventDefault()
    setPagina(1)
    setConsulta(buscar.trim())
  }

  return (
    <section>
      {bienvenida && (
        <div className="aviso exito" role="status">
          ¡Bienvenido, {bienvenida}! Sesión iniciada correctamente.
          <button type="button" className="aviso-cerrar" onClick={descartarBienvenida} aria-label="Cerrar mensaje">
            ✕
          </button>
        </div>
      )}
      <div className="encabezado">
        <div>
          <h1>Tablero de recursos</h1>
          <p className="subtitulo">{meta ? `${meta.total} recurso(s) registrado(s)` : 'Catálogo administrativo'}</p>
        </div>
        <button type="button" className="boton secundario" onClick={recargar} disabled={cargando}>
          ↻ Recargar
        </button>
      </div>

      <form className="filtros" onSubmit={aplicarBusqueda}>
        <input type="search" placeholder="Buscar por nombre o descripción" value={buscar} onChange={(e) => setBuscar(e.target.value)} />
        <select
          value={estado}
          onChange={(e) => {
            setPagina(1)
            setEstado(e.target.value)
          }}
          aria-label="Filtrar por estado"
        >
          <option value="">Todos (incluye inactivos)</option>
          <option value="activos">Solo activos</option>
          <option value="inactivos">Solo inactivos</option>
        </select>
        <button type="submit" className="boton">
          Buscar
        </button>
      </form>

      {cargando && <Spinner texto="Consultando la API…" />}

      {!cargando && error && <EstadoError error={error} onReintentar={recargar} />}

      {!cargando && !error && recursos.length === 0 && (
        <div className="estado">
          <h2>No hay recursos para mostrar</h2>
          <p>La API respondió correctamente pero no devolvió registros con estos filtros.</p>
        </div>
      )}

      {!cargando && !error && recursos.length > 0 && (
        <>
          <div className="grid">
            {recursos.map((r) => (
              <RecursoCard key={r.id} recurso={r} />
            ))}
          </div>
          <Paginacion meta={meta} onCambiar={setPagina} deshabilitado={cargando} />
        </>
      )}
    </section>
  )
}

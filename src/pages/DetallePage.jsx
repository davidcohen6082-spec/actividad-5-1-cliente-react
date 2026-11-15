import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import EstadoError from '../components/EstadoError.jsx'
import ImagenConFallback from '../components/ImagenConFallback.jsx'
import Spinner from '../components/Spinner.jsx'
import { getRecursoById } from '../services/recursosApi.js'
import { formatoFecha, formatoMoneda } from '../utils/formato.js'

/** Detalle de un recurso: consume GET /admin/recursos/{id}; imagen ampliada y galería. */
export default function DetallePage() {
  const { id } = useParams()
  const [recurso, setRecurso] = useState(null)
  const [cargando, setCargando] = useState(true)
  const [error, setError] = useState(null)
  const [intento, setIntento] = useState(0)
  const [seleccionada, setSeleccionada] = useState(0)
  const [ampliada, setAmpliada] = useState(false)

  useEffect(() => {
    const controlador = new AbortController()
    setCargando(true)
    setError(null)
    setSeleccionada(0)

    getRecursoById(id, { signal: controlador.signal })
      .then((r) => {
        setRecurso(r)
        setCargando(false)
      })
      .catch((err) => {
        if (err.tipo === 'cancelado') return
        setError(err)
        setCargando(false)
      })

    return () => controlador.abort()
  }, [id, intento])

  if (cargando) return <Spinner texto="Cargando el detalle…" />
  if (error) return <EstadoError error={error} onReintentar={error.tipo === 'no-encontrado' ? null : () => setIntento((n) => n + 1)} volver />

  const imagen = recurso.imagenes[seleccionada] ?? null

  return (
    <section className="detalle">
      <Link to="/" className="enlace-volver">
        ← Volver al tablero
      </Link>

      <div className="detalle-grid">
        <div className="galeria">
          <button type="button" className="imagen-grande" onClick={() => setAmpliada(true)} aria-label="Ampliar imagen">
            <ImagenConFallback src={imagen} alt={recurso.nombre} />
            <span className="lupa">🔍 Ampliar</span>
          </button>

          {recurso.imagenes.length > 1 && (
            <div className="miniaturas">
              {recurso.imagenes.map((src, i) => (
                <button key={src} type="button" className={i === seleccionada ? 'activa' : ''} onClick={() => setSeleccionada(i)} aria-label={`Imagen ${i + 1}`}>
                  <ImagenConFallback src={src} alt={`${recurso.nombre} ${i + 1}`} />
                </button>
              ))}
            </div>
          )}
        </div>

        <div className="informacion">
          <span className={`insignia ${recurso.activo ? 'ok' : 'off'}`}>{recurso.estado}</span>
          <h1>{recurso.nombre}</h1>
          <p className="categoria">{recurso.categoria}</p>
          <p className="precio-grande">{formatoMoneda(recurso.precio)}</p>
          <p>{recurso.descripcion || 'Sin descripción.'}</p>

          <dl className="datos">
            <dt>Condición</dt>
            <dd>{recurso.condicion}</dd>
            <dt>Talla</dt>
            <dd>{recurso.talla || '—'}</dd>
            <dt>Stock</dt>
            <dd>{recurso.stock}</dd>
            <dt>Publicado por</dt>
            <dd>{recurso.publicadoPor || '—'}</dd>
            <dt>Registrado</dt>
            <dd>{formatoFecha(recurso.creadoEn)}</dd>
            <dt>Actualizado</dt>
            <dd>{formatoFecha(recurso.actualizadoEn)}</dd>
          </dl>
        </div>
      </div>

      {ampliada && (
        <div className="modal" role="dialog" aria-modal="true" onClick={() => setAmpliada(false)}>
          <ImagenConFallback src={imagen} alt={recurso.nombre} className="modal-imagen" />
          <button type="button" className="modal-cerrar" onClick={() => setAmpliada(false)} aria-label="Cerrar">
            ✕
          </button>
        </div>
      )}
    </section>
  )
}

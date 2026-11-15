import { Link } from 'react-router-dom'
import { formatoMoneda } from '../utils/formato.js'
import ImagenConFallback from './ImagenConFallback.jsx'

export default function RecursoCard({ recurso }) {
  return (
    <article className={`card ${recurso.activo ? '' : 'inactivo'}`}>
      <Link to={`/recursos/${recurso.id}`} className="card-imagen" aria-label={`Ver detalle de ${recurso.nombre}`}>
        <ImagenConFallback src={recurso.imagenPrincipal} alt={recurso.nombre} />
        <span className={`insignia ${recurso.activo ? 'ok' : 'off'}`}>{recurso.estado}</span>
      </Link>

      <div className="card-cuerpo">
        <h3>{recurso.nombre}</h3>
        <p className="categoria">{recurso.categoria}</p>
        <div className="fila">
          <strong className="precio">{formatoMoneda(recurso.precio)}</strong>
          <span className={recurso.stock > 0 ? 'stock' : 'stock agotado'}>
            {recurso.stock > 0 ? `${recurso.stock} en stock` : 'Agotado'}
          </span>
        </div>
        <Link to={`/recursos/${recurso.id}`} className="boton pequeno">
          Ver detalle
        </Link>
      </div>
    </article>
  )
}

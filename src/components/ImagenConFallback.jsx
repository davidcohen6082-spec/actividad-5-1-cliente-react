import { useEffect, useState } from 'react'
import { PLACEHOLDER } from '../utils/imagen.js'

/** <img> que muestra una imagen por defecto si la ruta no existe o no es accesible. */
export default function ImagenConFallback({ src, alt, className = '' }) {
  const [fallo, setFallo] = useState(false)

  // Si cambia la ruta (otra tarjeta, otra imagen de la galería) se vuelve a intentar.
  useEffect(() => setFallo(false), [src])

  return (
    <img
      className={className}
      src={fallo || !src ? PLACEHOLDER : src}
      alt={alt}
      loading="lazy"
      onError={() => setFallo(true)}
    />
  )
}

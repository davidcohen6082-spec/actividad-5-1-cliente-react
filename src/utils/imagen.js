/**
 * Utilidades de imágenes. Laravel devuelve la ruta pública del archivo (storage/ o images/).
 * El cliente la convierte en una URL ABSOLUTA apuntando al servidor de Laravel para poder
 * pintarla en un <img> aunque el frontend viva en otro origen (otro puerto).
 */

/** Imagen por defecto (SVG embebido en un data URI, no depende de ningún servidor). */
export const PLACEHOLDER =
  'data:image/svg+xml;utf8,' +
  encodeURIComponent(
    '<svg xmlns="http://www.w3.org/2000/svg" width="600" height="450" viewBox="0 0 600 450">' +
      '<rect width="600" height="450" fill="#e5e7eb"/>' +
      '<g fill="none" stroke="#9ca3af" stroke-width="10" stroke-linecap="round" stroke-linejoin="round">' +
      '<path d="M215 140l-70 45 30 45 30-18v120h150V212l30 18 30-45-70-45a45 45 0 0 1-120 0z"/></g>' +
      '<text x="300" y="400" text-anchor="middle" font-family="Arial" font-size="26" fill="#6b7280">Sin imagen</text>' +
      '</svg>',
  )

/** Origen del servidor (http://localhost:8000) a partir de la URL base de la API. */
export function origenServidor(apiUrl) {
  try {
    return new URL(apiUrl).origin
  } catch {
    return ''
  }
}

/**
 * Convierte la ruta devuelta por la API en una URL absoluta.
 *   "http://127.0.0.1:8000/storage/recursos/a.jpg" -> se respeta (pero se alinea al origen configurado)
 *   "storage/productos/a.jpg" o "/storage/productos/a.jpg" -> "http://localhost:8000/storage/productos/a.jpg"
 *   null / "" -> null
 */
export function construirUrlImagen(ruta, apiUrl) {
  if (!ruta || typeof ruta !== 'string') return null
  const origen = origenServidor(apiUrl)

  if (/^https?:\/\//i.test(ruta)) {
    // Si Laravel armó la URL con otro host (127.0.0.1 vs localhost) se usa el origen configurado,
    // así todas las peticiones salen al mismo servidor.
    try {
      const u = new URL(ruta)
      return origen ? `${origen}${u.pathname}${u.search}` : ruta
    } catch {
      return ruta
    }
  }

  return `${origen}/${ruta.replace(/^\/+/, '')}`
}

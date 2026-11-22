/**
 * Errores normalizados del cliente. La interfaz solo necesita saber QUÉ tipo de fallo ocurrió.
 * (Módulo puro, sin dependencias: se prueba con node --test.)
 */
export class ApiError extends Error {
  constructor(tipo, mensaje, estado = null, errores = null) {
    super(mensaje)
    this.name = 'ApiError'
    // 'red' | 'timeout' | 'no-encontrado' | 'servidor' | 'no-autorizado' | 'prohibido' | 'validacion' | 'http' | 'cancelado'
    this.tipo = tipo
    this.estado = estado
    this.errores = errores
  }
}

export function normalizarError(error) {
  if (error instanceof ApiError) return error
  if (error?.code === 'ERR_CANCELED' || error?.name === 'CanceledError') return new ApiError('cancelado', 'Petición cancelada.')

  if (error?.response) {
    const { status, data } = error.response
    const detalle = data?.message

    if (status === 401) return new ApiError('no-autorizado', detalle || 'Sesión no válida o credenciales incorrectas (401).', 401)
    if (status === 403) return new ApiError('prohibido', detalle || 'No tienes permiso para realizar esta acción (403).', 403)
    if (status === 404) return new ApiError('no-encontrado', detalle || 'El recurso solicitado no existe.', 404)
    if (status === 422) {
      const primero = data?.errors ? Object.values(data.errors).flat()[0] : null
      return new ApiError('validacion', primero || detalle || 'Datos no válidos.', 422, data?.errors ?? null)
    }
    if (status >= 500) return new ApiError('servidor', 'El servidor tuvo un problema al procesar la solicitud (error 500).', status)
    return new ApiError('http', detalle || `La API respondió con el código ${status}.`, status)
  }

  if (error?.code === 'ECONNABORTED') return new ApiError('timeout', 'La API tardó demasiado en responder. Intenta de nuevo.')

  return new ApiError('red', 'No se pudo conectar con la API. Verifica que Laravel esté encendido (php artisan serve).')
}

import axios from 'axios'
import { mapRecurso as mapear } from './mapeo.js'

/**
 * Capa de API del cliente (Actividad 5.1).
 * Toda la comunicación con Laravel pasa por este archivo: componentes y páginas nunca llaman
 * a Axios directamente, solo a getRecursos() y getRecursoById().
 */

export const API_URL = (import.meta.env?.VITE_API_URL ?? 'http://localhost:8000/api/v1/admin').replace(/\/+$/, '')

// Instancia de Axios (cliente HTTP) con la URL base y un tiempo máximo de espera.
export const http = axios.create({
  baseURL: API_URL,
  timeout: 10000,
  headers: { Accept: 'application/json' },
})

/** Error normalizado: la interfaz solo necesita saber qué tipo de fallo ocurrió. */
export class ApiError extends Error {
  constructor(tipo, mensaje, estado = null) {
    super(mensaje)
    this.name = 'ApiError'
    this.tipo = tipo // 'red' | 'timeout' | 'no-encontrado' | 'servidor' | 'http'
    this.estado = estado
  }
}

export function normalizarError(error) {
  if (error instanceof ApiError) return error
  if (axios.isCancel?.(error) || error?.code === 'ERR_CANCELED') return new ApiError('cancelado', 'Petición cancelada.')

  if (error?.response) {
    const { status, data } = error.response
    const detalle = data?.message
    if (status === 404) return new ApiError('no-encontrado', detalle || 'El recurso solicitado no existe.', 404)
    if (status >= 500) return new ApiError('servidor', 'El servidor tuvo un problema al procesar la solicitud (error 500).', status)
    return new ApiError('http', detalle || `La API respondió con el código ${status}.`, status)
  }

  if (error?.code === 'ECONNABORTED') {
    return new ApiError('timeout', 'La API tardó demasiado en responder. Intenta de nuevo.')
  }

  return new ApiError('red', 'No se pudo conectar con la API. Verifica que Laravel esté encendido (php artisan serve).')
}

/** Transforma el JSON de Laravel en el modelo que usa la interfaz (ver mapeo.js). */
export const mapRecurso = (raw) => mapear(raw, API_URL)

/**
 * GET /admin/recursos — listado completo (incluye inactivos), paginado.
 * @param {{page?:number, per_page?:number, buscar?:string, estado?:string}} params
 * @returns {Promise<{items: object[], meta: {total:number, current_page:number, last_page:number, per_page:number}}>}
 */
export async function getRecursos(params = {}, { signal } = {}) {
  try {
    const limpios = Object.fromEntries(Object.entries(params).filter(([, v]) => v !== '' && v != null))
    const { data } = await http.get('/recursos', { params: limpios, signal })

    return {
      items: (data.data ?? []).map((r) => mapRecurso(r)),
      meta: {
        total: data.meta?.total ?? 0,
        current_page: data.meta?.current_page ?? 1,
        last_page: data.meta?.last_page ?? 1,
        per_page: data.meta?.per_page ?? (data.data?.length ?? 0),
      },
    }
  } catch (error) {
    throw normalizarError(error)
  }
}

/** GET /admin/recursos/{id} — detalle completo con su galería de imágenes. */
export async function getRecursoById(id, { signal } = {}) {
  try {
    const { data } = await http.get(`/recursos/${encodeURIComponent(id)}`, { signal })
    return mapRecurso(data.data)
  } catch (error) {
    throw normalizarError(error)
  }
}

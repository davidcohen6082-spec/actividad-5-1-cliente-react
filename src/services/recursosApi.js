import { normalizarError } from './errores.js'
import { API_URL, http } from './http.js'
import { mapRecurso as mapear } from './mapeo.js'

/**
 * Capa de API de recursos (Actividad 5.1, ahora autenticada en la 5.2).
 * Componentes y páginas nunca llaman a Axios directamente, solo a getRecursos() y getRecursoById().
 * El token Bearer lo agrega automáticamente el interceptor (ver interceptores.js).
 */
export { API_URL, http }
export { ApiError, normalizarError } from './errores.js'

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

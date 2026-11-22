/**
 * Interceptores HTTP (Actividad 5.2). Módulo puro: recibe la instancia de Axios por parámetro.
 *
 *  1) PETICIÓN  -> adjunta automáticamente  Authorization: Bearer <token>  a todas las llamadas
 *                  (excepto al login, que es el que entrega el token).
 *  2) RESPUESTA -> ante 401 (token vencido, alterado o revocado) o 403 (sin permisos) limpia la sesión,
 *                  deja un mensaje informativo y avisa a la aplicación para redirigir al Login.
 */
export const MENSAJE_401 = 'Tu sesión expiró o el token ya no es válido. Inicia sesión de nuevo.'
export const MENSAJE_403 = 'No tienes permiso para acceder a este recurso. Inicia sesión con una cuenta autorizada.'

const esLogin = (config) => /\/login\/?$/.test(config?.url ?? '')

export function instalarInterceptores(instancia, { sesion, alExpirar = () => {} }) {
  const idPeticion = instancia.interceptors.request.use((config) => {
    const token = sesion.token()
    if (token && !esLogin(config)) {
      config.headers = config.headers ?? {}
      config.headers.Authorization = `Bearer ${token}`
    }
    return config
  })

  const idRespuesta = instancia.interceptors.response.use(
    (respuesta) => respuesta,
    (error) => {
      const estado = error?.response?.status
      // Un 401 en el propio login significa "credenciales incorrectas": lo maneja el formulario.
      if ((estado === 401 || estado === 403) && !esLogin(error.config)) {
        sesion.limpiar()
        sesion.setMensaje(estado === 401 ? MENSAJE_401 : MENSAJE_403)
        alExpirar(estado)
      }
      return Promise.reject(error)
    },
  )

  return { idPeticion, idRespuesta }
}

import { normalizarError } from './errores.js'
import { http } from './http.js'
import { sesion } from './sesion.js'

/**
 * POST /admin/login  ->  guarda token + perfil en sessionStorage y devuelve el perfil.
 * El backend identifica a los administradores por "usuario" (no tienen correo en la tabla).
 */
export async function login(usuario, password) {
  try {
    const { data } = await http.post('/login', { usuario, password })
    const { token, administrador } = data.data
    sesion.guardar({ token, usuario: administrador })
    return administrador
  } catch (error) {
    throw normalizarError(error)
  }
}

/**
 * POST /admin/logout  ->  revoca el token en la base de datos de Laravel (el interceptor envía el Bearer).
 * Pase lo que pase con el servidor, la sesión local SIEMPRE se destruye.
 */
export async function logout() {
  let revocado = true
  try {
    await http.post('/logout')
  } catch {
    revocado = false // sin red o token ya vencido: el token del servidor expirará por sí solo
  } finally {
    sesion.limpiar()
    sesion.setMensaje(revocado ? 'Cerraste sesión correctamente.' : 'Sesión cerrada en este navegador.')
  }
  return revocado
}

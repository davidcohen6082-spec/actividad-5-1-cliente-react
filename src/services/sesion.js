/**
 * Gestión de la sesión en el navegador (Actividad 5.2).
 *
 * Se usa sessionStorage: la sesión vive mientras la pestaña esté abierta y se borra al cerrarla,
 * lo que reduce el tiempo de exposición del token frente a localStorage (que persiste para siempre).
 * Claves:  admin_token     -> Bearer Token de Sanctum
 *          admin_usuario   -> perfil del administrador (JSON: nombre_completo, usuario, nivel)
 *          admin_mensaje   -> aviso informativo para mostrar en el Login (sesión expirada, logout...)
 */
export const CLAVE_TOKEN = 'admin_token'
export const CLAVE_USUARIO = 'admin_usuario'
export const CLAVE_MENSAJE = 'admin_mensaje'

function almacenamientoEnMemoria() {
  const datos = new Map()
  return {
    getItem: (k) => (datos.has(k) ? datos.get(k) : null),
    setItem: (k, v) => void datos.set(k, String(v)),
    removeItem: (k) => void datos.delete(k),
  }
}

/** Crea el servicio de sesión sobre cualquier objeto compatible con Storage (permite probarlo). */
export function crearSesion(almacen) {
  const leer = (clave) => {
    try {
      return almacen.getItem(clave)
    } catch {
      return null // almacenamiento bloqueado: se trata como "sin sesión"
    }
  }
  const escribir = (clave, valor) => {
    try {
      almacen.setItem(clave, valor)
    } catch {
      /* sin espacio o bloqueado: no hay sesión persistente */
    }
  }
  const borrar = (clave) => {
    try {
      almacen.removeItem(clave)
    } catch {
      /* nada que borrar */
    }
  }

  const token = () => leer(CLAVE_TOKEN) || null

  const usuario = () => {
    const bruto = leer(CLAVE_USUARIO)
    if (!bruto) return null
    try {
      const dato = JSON.parse(bruto)
      return dato && typeof dato === 'object' ? dato : null
    } catch {
      return null
    }
  }

  return {
    guardar({ token: nuevoToken, usuario: perfil }) {
      escribir(CLAVE_TOKEN, nuevoToken)
      escribir(CLAVE_USUARIO, JSON.stringify(perfil))
    },
    token,
    usuario,
    /** Sesión activa = hay token Y hay perfil. Si falta cualquiera de los dos, no hay sesión. */
    activa: () => Boolean(token() && usuario()),
    limpiar() {
      borrar(CLAVE_TOKEN)
      borrar(CLAVE_USUARIO)
    },
    setMensaje: (texto) => escribir(CLAVE_MENSAJE, texto),
    mensaje: () => leer(CLAVE_MENSAJE),
    limpiarMensaje: () => borrar(CLAVE_MENSAJE),
  }
}

export const sesion = crearSesion(typeof sessionStorage !== 'undefined' ? sessionStorage : almacenamientoEnMemoria())

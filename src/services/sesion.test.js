import assert from 'node:assert/strict'
import test from 'node:test'
import { CLAVE_TOKEN, CLAVE_USUARIO, crearSesion } from './sesion.js'

const memoria = () => {
  const m = new Map()
  return { getItem: (k) => (m.has(k) ? m.get(k) : null), setItem: (k, v) => m.set(k, String(v)), removeItem: (k) => m.delete(k), _m: m }
}
const admin = { id: 1, nombre_completo: 'David Cohen', usuario: 'admin', nivel: 3 }

test('guardar persiste token y perfil; activa() es true', () => {
  const al = memoria(); const s = crearSesion(al)
  s.guardar({ token: '1|abc', usuario: admin })
  assert.equal(s.token(), '1|abc')
  assert.deepEqual(s.usuario(), admin)
  assert.equal(s.activa(), true)
  assert.equal(al.getItem(CLAVE_TOKEN), '1|abc')
})

test('sin token no hay sesión aunque exista el perfil (token borrado a mano)', () => {
  const al = memoria(); const s = crearSesion(al)
  s.guardar({ token: '1|abc', usuario: admin })
  al.removeItem(CLAVE_TOKEN)
  assert.equal(s.activa(), false)
})

test('un perfil corrupto invalida la sesión', () => {
  const al = memoria(); const s = crearSesion(al)
  s.guardar({ token: '1|abc', usuario: admin })
  al.setItem(CLAVE_USUARIO, '{no es json')
  assert.equal(s.usuario(), null)
  assert.equal(s.activa(), false)
})

test('limpiar borra token y perfil pero conserva el mensaje', () => {
  const s = crearSesion(memoria())
  s.guardar({ token: 't', usuario: admin })
  s.setMensaje('hola')
  s.limpiar()
  assert.equal(s.token(), null); assert.equal(s.usuario(), null); assert.equal(s.activa(), false)
  assert.equal(s.mensaje(), 'hola')
  s.limpiarMensaje()
  assert.equal(s.mensaje(), null)
})

test('un almacenamiento que lanza errores no rompe la app', () => {
  const roto = { getItem() { throw new Error('bloqueado') }, setItem() { throw new Error('bloqueado') }, removeItem() { throw new Error('bloqueado') } }
  const s = crearSesion(roto)
  assert.doesNotThrow(() => s.guardar({ token: 't', usuario: admin }))
  assert.equal(s.activa(), false)
  assert.doesNotThrow(() => s.limpiar())
})

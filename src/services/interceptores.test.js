import assert from 'node:assert/strict'
import test from 'node:test'
import { MENSAJE_401, MENSAJE_403, instalarInterceptores } from './interceptores.js'
import { crearSesion } from './sesion.js'

const memoria = () => { const m = new Map(); return { getItem: (k) => m.get(k) ?? null, setItem: (k, v) => m.set(k, String(v)), removeItem: (k) => m.delete(k) } }

/** Instancia falsa de Axios que solo captura los interceptores registrados. */
function axiosFalso() {
  const h = {}
  return {
    interceptors: {
      request: { use: (f) => { h.peticion = f; return 0 } },
      response: { use: (ok, mal) => { h.ok = ok; h.mal = mal; return 0 } },
    },
    h,
  }
}
const admin = { nombre_completo: 'David', usuario: 'admin', nivel: 3 }

function preparar() {
  const sesion = crearSesion(memoria()); const ax = axiosFalso(); const avisos = []
  instalarInterceptores(ax, { sesion, alExpirar: (e) => avisos.push(e) })
  return { sesion, ax, avisos }
}

test('con sesión, toda petición lleva Authorization: Bearer <token>', () => {
  const { sesion, ax } = preparar()
  sesion.guardar({ token: '7|TOKEN', usuario: admin })
  const config = ax.h.peticion({ url: '/recursos', headers: {} })
  assert.equal(config.headers.Authorization, 'Bearer 7|TOKEN')
})

test('sin sesión no se agrega el encabezado', () => {
  const { ax } = preparar()
  const config = ax.h.peticion({ url: '/recursos', headers: {} })
  assert.equal(config.headers.Authorization, undefined)
})

test('el login nunca envía Authorization, aunque haya un token viejo', () => {
  const { sesion, ax } = preparar()
  sesion.guardar({ token: 'viejo', usuario: admin })
  assert.equal(ax.h.peticion({ url: '/login', headers: {} }).headers.Authorization, undefined)
})

test('401 limpia la sesión, deja mensaje, avisa y rechaza el error', async () => {
  const { sesion, ax, avisos } = preparar()
  sesion.guardar({ token: 't', usuario: admin })
  const error = { response: { status: 401 }, config: { url: '/recursos' } }
  await assert.rejects(ax.h.mal(error), (e) => e === error)
  assert.equal(sesion.activa(), false)
  assert.equal(sesion.mensaje(), MENSAJE_401)
  assert.deepEqual(avisos, [401])
})

test('403 también cierra la sesión con su propio mensaje', async () => {
  const { sesion, ax, avisos } = preparar()
  sesion.guardar({ token: 't', usuario: admin })
  await assert.rejects(ax.h.mal({ response: { status: 403 }, config: { url: '/usuarios' } }))
  assert.equal(sesion.activa(), false)
  assert.equal(sesion.mensaje(), MENSAJE_403)
  assert.deepEqual(avisos, [403])
})

test('un 401 del propio login (credenciales incorrectas) NO cierra nada ni redirige', async () => {
  const { sesion, ax, avisos } = preparar()
  await assert.rejects(ax.h.mal({ response: { status: 401 }, config: { url: '/login' } }))
  assert.equal(sesion.mensaje(), null)
  assert.deepEqual(avisos, [])
})

test('404, 422, 500 y errores de red no tocan la sesión', async () => {
  const { sesion, ax, avisos } = preparar()
  sesion.guardar({ token: 't', usuario: admin })
  for (const e of [{ response: { status: 404 }, config: { url: '/recursos/9' } }, { response: { status: 422 }, config: { url: '/x' } }, { response: { status: 500 }, config: { url: '/x' } }, { code: 'ERR_NETWORK', config: { url: '/x' } }]) {
    await assert.rejects(ax.h.mal(e))
  }
  assert.equal(sesion.activa(), true)
  assert.deepEqual(avisos, [])
})

test('las respuestas correctas pasan sin cambios', () => {
  const { ax } = preparar()
  const r = { status: 200, data: {} }
  assert.equal(ax.h.ok(r), r)
})

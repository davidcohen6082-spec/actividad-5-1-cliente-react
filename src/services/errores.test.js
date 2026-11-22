import assert from 'node:assert/strict'
import test from 'node:test'
import { ApiError, normalizarError } from './errores.js'

const resp = (status, data) => ({ response: { status, data } })

test('mapea cada código HTTP al tipo de error correcto', () => {
  assert.equal(normalizarError(resp(401, { message: 'Usuario o contraseña incorrectos.' })).tipo, 'no-autorizado')
  assert.equal(normalizarError(resp(401, { message: 'Usuario o contraseña incorrectos.' })).message, 'Usuario o contraseña incorrectos.')
  assert.equal(normalizarError(resp(403)).tipo, 'prohibido')
  assert.equal(normalizarError(resp(404)).tipo, 'no-encontrado')
  assert.equal(normalizarError(resp(500)).tipo, 'servidor')
  assert.equal(normalizarError(resp(503)).tipo, 'servidor')
  assert.equal(normalizarError(resp(418)).tipo, 'http')
})

test('422 usa el primer mensaje de validación', () => {
  const e = normalizarError(resp(422, { message: 'x', errors: { usuario: ['El usuario es obligatorio.'], password: ['La contraseña es obligatoria.'] } }))
  assert.equal(e.tipo, 'validacion'); assert.equal(e.message, 'El usuario es obligatorio.'); assert.equal(e.estado, 422)
})

test('sin respuesta: timeout, cancelación y red caída', () => {
  assert.equal(normalizarError({ code: 'ECONNABORTED' }).tipo, 'timeout')
  assert.equal(normalizarError({ code: 'ERR_CANCELED' }).tipo, 'cancelado')
  assert.equal(normalizarError({ code: 'ERR_NETWORK' }).tipo, 'red')
})

test('un ApiError ya normalizado se devuelve igual', () => {
  const e = new ApiError('red', 'x')
  assert.equal(normalizarError(e), e)
})

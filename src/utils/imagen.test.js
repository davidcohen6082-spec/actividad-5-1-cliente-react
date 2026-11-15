import assert from 'node:assert/strict'
import test from 'node:test'
import { mapRecurso } from '../services/mapeo.js'
import { PLACEHOLDER, construirUrlImagen, origenServidor } from './imagen.js'

const API = 'http://localhost:8000/api/v1/admin'

test('origenServidor obtiene el origen de la URL base', () => {
  assert.equal(origenServidor(API), 'http://localhost:8000')
  assert.equal(origenServidor('no es url'), '')
})

test('construirUrlImagen arma URL absoluta desde rutas relativas', () => {
  assert.equal(construirUrlImagen('storage/productos/a.jpg', API), 'http://localhost:8000/storage/productos/a.jpg')
  assert.equal(construirUrlImagen('/images/productos/b.png', API), 'http://localhost:8000/images/productos/b.png')
})

test('construirUrlImagen alinea URLs absolutas al origen configurado', () => {
  assert.equal(construirUrlImagen('http://127.0.0.1:8000/storage/recursos/c.jpg', API), 'http://localhost:8000/storage/recursos/c.jpg')
})

test('construirUrlImagen devuelve null si no hay imagen', () => {
  assert.equal(construirUrlImagen(null, API), null)
  assert.equal(construirUrlImagen('', API), null)
  assert.equal(construirUrlImagen(undefined, API), null)
})

test('PLACEHOLDER es un data URI SVG', () => {
  assert.ok(PLACEHOLDER.startsWith('data:image/svg+xml'))
})

test('mapRecurso transforma el JSON de Laravel al modelo de la interfaz', () => {
  const r = mapRecurso(
    {
      id: 7, nombre: 'Chamarra', descripcion: null, categoria: { id: 2, nombre: 'Abrigos' }, condicion: 'usado', talla: 'M',
      precio: '150.50', stock: 4, activo: true, estado: 'activo', imagen_url: 'http://127.0.0.1:8000/images/productos/x.jpg',
      imagenes: ['http://127.0.0.1:8000/images/productos/x.jpg'], creado_en: '2026-11-01T10:00:00+00:00',
    },
    API,
  )
  assert.equal(r.id, 7)
  assert.equal(r.categoria, 'Abrigos')
  assert.equal(r.precio, 150.5)
  assert.equal(r.descripcion, '')
  assert.equal(r.imagenPrincipal, 'http://localhost:8000/images/productos/x.jpg')
  assert.deepEqual(r.imagenes, ['http://localhost:8000/images/productos/x.jpg'])
})

test('mapRecurso tolera recursos sin imagen, sin categoría e inactivos', () => {
  const r = mapRecurso({ id: 1, nombre: 'Sin foto', categoria: null, precio: 10, stock: 0, activo: false, imagen_url: null, imagenes: [] }, API)
  assert.equal(r.imagenPrincipal, null)
  assert.deepEqual(r.imagenes, [])
  assert.equal(r.categoria, 'Sin categoría')
  assert.equal(r.activo, false)
  assert.equal(r.estado, 'inactivo')
})

test('mapRecurso usa imagen_url cuando no viene el arreglo imagenes', () => {
  const r = mapRecurso({ id: 2, nombre: 'X', precio: 1, stock: 1, imagen_url: 'storage/productos/z.jpg' }, API)
  assert.deepEqual(r.imagenes, ['http://localhost:8000/storage/productos/z.jpg'])
})

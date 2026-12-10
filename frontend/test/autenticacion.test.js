import { afterEach, beforeEach, test } from 'node:test'
import assert from 'node:assert/strict'
import { obtenerTokenProtegido, manejarRespuestaProtegida, peticionProtegida } from '../autenticacion.js'

let token
let destinos
const originales = Object.fromEntries(['sessionStorage', 'window', 'fetch'].map(clave => [clave, Object.getOwnPropertyDescriptor(globalThis, clave)]))

beforeEach(() => {
  token = 'sesion-de-prueba'
  destinos = []
  Object.defineProperty(globalThis, 'sessionStorage', { configurable: true, value: {
    getItem: clave => clave === 'token' ? token : null,
    removeItem: clave => { assert.equal(clave, 'token'); token = null }
  } })
  Object.defineProperty(globalThis, 'window', { configurable: true, value: {
    location: { replace: destino => destinos.push(destino) }
  } })
})

afterEach(() => {
  for (const [clave, descriptor] of Object.entries(originales)) {
    if (descriptor) Object.defineProperty(globalThis, clave, descriptor)
    else delete globalThis[clave]
  }
})

test('obtiene el token vigente sin navegar', () => {
  assert.equal(obtenerTokenProtegido(), token)
  assert.deepEqual(destinos, [])
})

test('sin token reemplaza la ubicación y evita la petición protegida', async () => {
  token = null
  globalThis.fetch = () => assert.fail('No debe consultar la API sin token')
  assert.equal(await peticionProtegida('/pedidos'), null)
  assert.deepEqual(destinos, ['/cuenta'])
})

test('un 401 elimina el token y usa replace antes de leer el cuerpo', async () => {
  globalThis.fetch = async () => new Response(null, { status: 401 })
  assert.equal(await peticionProtegida('/pedidos'), null)
  assert.equal(token, null)
  assert.deepEqual(destinos, ['/cuenta'])
})

for (const codigo of [200, 400, 403, 500, 503]) {
  test(`el manejador conserva la sesión ante ${codigo}`, () => {
    assert.equal(manejarRespuestaProtegida({ status: codigo }), true)
    assert.equal(token, 'sesion-de-prueba')
    assert.deepEqual(destinos, [])
  })
}

for (const [codigo, mensaje] of [[403, /Acceso denegado/], [500, /error del servidor/], [503, /error del servidor/]]) {
  test(`la petición muestra un error por ${codigo} sin cerrar la sesión, incluso sin JSON`, async () => {
    globalThis.fetch = async () => new Response('Error', { status: codigo })
    await assert.rejects(peticionProtegida('/admin/pedidos'), mensaje)
    assert.equal(token, 'sesion-de-prueba')
    assert.deepEqual(destinos, [])
  })
}

test('una conexión fallida conserva la sesión y da un mensaje de conexión', async () => {
  globalThis.fetch = async () => { throw new TypeError('Failed to fetch') }
  await assert.rejects(peticionProtegida('/admin/pedidos'), /No se pudo conectar/)
  assert.equal(token, 'sesion-de-prueba')
  assert.deepEqual(destinos, [])
})

test('conserva la cancelación de una petición sin cerrar la sesión', async () => {
  const error = new DOMException('Cancelada', 'AbortError')
  globalThis.fetch = async () => { throw error }
  await assert.rejects(peticionProtegida('/pedidos'), recibido => recibido === error)
  assert.equal(token, 'sesion-de-prueba')
  assert.deepEqual(destinos, [])
})

test('añade la autorización y conserva headers, cuerpo multipart y signal', async () => {
  const cuerpo = new FormData()
  cuerpo.append('nombre', 'Producto')
  const signal = new AbortController().signal
  const respuesta = new Response('{}')
  globalThis.fetch = async (url, opciones) => {
    assert.equal(url, '/productos')
    assert.equal(opciones.method, 'POST')
    assert.equal(opciones.headers.get('Authorization'), 'Bearer sesion-de-prueba')
    assert.equal(opciones.headers.get('Accept'), 'application/json')
    assert.equal(opciones.headers.has('Content-Type'), false)
    assert.equal(opciones.body, cuerpo)
    assert.equal(opciones.signal, signal)
    return respuesta
  }
  assert.equal(await peticionProtegida('/productos', { method: 'POST', headers: { Accept: 'application/json' }, body: cuerpo, signal }), respuesta)
})

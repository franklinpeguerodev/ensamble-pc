const { test, before, after } = require('node:test')
const assert = require('node:assert/strict')
const { once } = require('node:events')
const { readFile, unlink } = require('node:fs/promises')
const path = require('node:path')
const jwt = require('jsonwebtoken')

process.env.JWT_SECRET = 'clave-exclusiva-de-las-pruebas-de-fotos'
const { app } = require('../app')
const Producto = require('../models/Producto')
const Pedido = require('../models/Pedido')
const Usuario = require('../models/Usuario')
const Sesion = require('../models/Sesion')
const { guardarImagen, carpeta } = require('../middlewares/imagen')

const usuarioId = '000000000000000000000011'
const sesionId = '000000000000000000000021'
const productoId = '000000000000000000000001'
const pedidoId = '000000000000000000000031'
let server
let base
let foto

before(async () => {
  foto = await readFile(path.join(carpeta, 'seed-mouse.jpg'))
  server = app.listen(0, '127.0.0.1')
  await once(server, 'listening')
  base = 'http://127.0.0.1:' + server.address().port
})

after(async () => {
  await new Promise((resolve, reject) => server.close(error => error ? reject(error) : resolve()))
})

function limpiarFoto(t, obtenerRuta) {
  // Cada prueba elimina únicamente los archivos UUID que ella misma generó.
  t.after(async () => {
    const ruta = obtenerRuta()
    if (!ruta) return
    await unlink(path.join(carpeta, path.basename(ruta))).catch(error => {
      if (error.code !== 'ENOENT') throw error
    })
  })
}

async function preparar(t, conPedido) {
  const imagen = await guardarImagen({ buffer: foto, mimetype: 'image/jpeg' })
  limpiarFoto(t, () => imagen)
  const producto = new Producto({ _id: productoId, nombre: 'Mouse de prueba', descripcion: 'Foto del historial',
    precio: 750, categoria: 'Accesorios', stock: 4, imagen })
  let imagenPublicada = imagen
  limpiarFoto(t, () => producto.imagen !== imagen ? producto.imagen : null)

  t.mock.method(Sesion, 'findOne', async () => ({ _id: sesionId }))
  t.mock.method(Usuario, 'findById', async () => ({ _id: usuarioId, rol: 'admin' }))
  t.mock.method(Producto, 'findById', async () => producto)
  t.mock.method(producto, 'save', async () => {
    await producto.validate()
    imagenPublicada = producto.imagen
    return producto
  })
  t.mock.method(producto, 'deleteOne', async () => { imagenPublicada = null })
  // Solo se simula la persistencia: las rutas, multer y los archivos son reales.
  t.mock.method(Pedido, 'exists', async filtro => {
    assert.deepEqual(filtro, { 'items.imagen': imagen })
    return conPedido ? { _id: pedidoId } : null
  })
  t.mock.method(Producto, 'exists', async filtro => {
    return filtro.imagen === imagenPublicada ? { _id: productoId } : null
  })
  const pedido = { _id: pedidoId, usuario: usuarioId, items: [{ producto: productoId,
    nombre: producto.nombre, imagen, precio: 750, cantidad: 1, subtotal: 750 }], total: 750, estado: 'pendiente' }
  t.mock.method(Pedido, 'findOne', () => ({ lean: async () => pedido }))
  const token = jwt.sign({ sub: usuarioId, jti: sesionId }, process.env.JWT_SECRET, { expiresIn: '5m' })
  return { imagen, producto, headers: { Authorization: 'Bearer ' + token } }
}

function reemplazar(headers) {
  const datos = new FormData()
  datos.append('imagen', new Blob([foto], { type: 'image/jpeg' }), 'nueva.jpg')
  return fetch(base + '/productos/' + productoId, { method: 'PUT', headers, body: datos })
}

for (const accion of ['reemplazar', 'eliminar']) {
  for (const conPedido of [true, false]) {
    test(`${accion} un producto ${conPedido ? 'conserva la foto usada por pedidos' : 'borra la foto sin referencias'}`, async t => {
      const { imagen, producto, headers } = await preparar(t, conPedido)
      const respuesta = accion === 'reemplazar'
        ? await reemplazar(headers)
        : await fetch(base + '/productos/' + productoId, { method: 'DELETE', headers })
      assert.equal(respuesta.status, 200)

      if (accion === 'reemplazar') {
        const datos = await respuesta.json()
        assert.notEqual(datos.producto.imagen, imagen)
        assert.equal(datos.producto.imagen, producto.imagen)
        assert.equal((await fetch(base + producto.imagen)).status, 200)
      }
      const anterior = await fetch(base + imagen)
      assert.equal(anterior.status, conPedido ? 200 : 404)
      if (conPedido) {
        assert.deepEqual(Buffer.from(await anterior.arrayBuffer()), foto)
        const detalle = await fetch(base + '/pedidos/' + pedidoId, { headers })
        assert.equal(detalle.status, 200)
        const { pedido } = await detalle.json()
        assert.equal(pedido.items[0].imagen, imagen)
        assert.equal(pedido.total, 750)
      }
    })
  }
}

test('conserva una foto que todavía utiliza otro producto', async t => {
  const { imagen, headers } = await preparar(t, false)
  t.mock.method(Producto, 'exists', async filtro => {
    assert.deepEqual(filtro, { imagen })
    return { _id: '000000000000000000000002' }
  })
  const respuesta = await fetch(base + '/productos/' + productoId, { method: 'DELETE', headers })
  assert.equal(respuesta.status, 200)
  assert.equal((await fetch(base + imagen)).status, 200)
})

test('si no puede consultar las referencias conserva la foto y completa la eliminación del producto', async t => {
  const { imagen, headers } = await preparar(t, false)
  t.mock.method(Pedido, 'exists', async () => { throw new Error('Consulta no disponible') })
  const aviso = t.mock.method(console, 'error', () => {})
  const respuesta = await fetch(base + '/productos/' + productoId, { method: 'DELETE', headers })
  assert.equal(respuesta.status, 200)
  assert.equal((await fetch(base + imagen)).status, 200)
  assert.equal(aviso.mock.callCount(), 1)
})

test('si falla guardar el producto elimina la foto nueva sin tocar la anterior', async t => {
  const { imagen, producto, headers } = await preparar(t, false)
  t.mock.method(producto, 'save', async () => { throw new Error('No se pudo guardar') })
  // La foto nueva no llegó a publicarse ni a formar parte de un pedido.
  t.mock.method(Pedido, 'exists', async () => null)
  const respuesta = await reemplazar(headers)
  assert.equal(respuesta.status, 500)
  assert.notEqual(producto.imagen, imagen)
  assert.equal((await fetch(base + producto.imagen)).status, 404)
  assert.equal((await fetch(base + imagen)).status, 200)
})

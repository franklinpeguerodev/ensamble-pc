const { test, before, after } = require('node:test')
const assert = require('node:assert/strict')
const { once } = require('node:events')
const { readFile } = require('node:fs/promises')
const path = require('node:path')
const mongoose = require('mongoose')
const jwt = require('jsonwebtoken')

// Cada prueba sustituye solo la persistencia. HTTP, JWT, permisos y controladores son reales.
process.env.JWT_SECRET = 'clave-exclusiva-de-las-pruebas-de-integracion'
const { app } = require('../app')
const Usuario = require('../models/Usuario')
const Sesion = require('../models/Sesion')
const Producto = require('../models/Producto')
const Pedido = require('../models/Pedido')
const { sembrar } = require('../seed')

const cliente = '000000000000000000000011'
const otroCliente = '000000000000000000000012'
const sesion = '000000000000000000000021'
const productoA = '000000000000000000000001'
const productoB = '000000000000000000000002'
const pedidoId = '000000000000000000000031'
let server
let base

before(async () => {
  server = app.listen(0, '127.0.0.1')
  await once(server, 'listening')
  base = 'http://127.0.0.1:' + server.address().port
})
after(async () => {
  await new Promise((resolve, reject) => server.close(error => error ? reject(error) : resolve()))
})

function autenticar(t, rol = 'cliente', usuario = cliente) {
  t.mock.method(Sesion, 'findOne', async filtro => {
    assert.equal(filtro.usuarioId, usuario)
    assert.equal(filtro._id, sesion)
    assert.equal(filtro.revocadaEn, null)
    assert.ok(filtro.expiraEn.$gt instanceof Date)
    return { _id: sesion }
  })
  t.mock.method(Usuario, 'findById', async id => ({ _id: id, rol }))
  const token = jwt.sign({ sub: usuario, jti: sesion }, process.env.JWT_SECRET, { expiresIn: '5m' })
  return { Authorization: 'Bearer ' + token, 'Content-Type': 'application/json' }
}

function inventario(t, existencias = [5, 3]) {
  // Simula MongoDB sin replica set para comprobar la reserva y devolución de stock sin conectarse.
  t.mock.method(mongoose, 'startSession', async () => ({
    withTransaction: async () => { throw new Error('Transaction numbers are only allowed on a replica set member or mongos') },
    endSession: async () => {}
  }))
  const productos = [
    { _id: productoA, nombre: 'Producto A', precio: 10.15, stock: existencias[0], imagen: '/uploads/seed-memoria.jpg' },
    { _id: productoB, nombre: 'Producto B', precio: 20.10, stock: existencias[1], imagen: '/uploads/seed-mouse.jpg' }
  ]
  const stock = new Map(productos.map(p => [p._id, p.stock]))
  t.mock.method(Producto, 'find', filtro => ({ lean: async () => productos.filter(p => filtro._id.$in.includes(p._id)) }))
  t.mock.method(Producto, 'updateOne', async (filtro, cambio) => {
    const disponible = stock.get(filtro._id)
    if (filtro.stock && disponible < filtro.stock.$gte) return { modifiedCount: 0 }
    stock.set(filtro._id, disponible + cambio.$inc.stock)
    return { modifiedCount: 1 }
  })
  return stock
}

function crearPedido(t) {
  return t.mock.method(Pedido, 'create', async ([datos]) => {
    const pedido = new Pedido({ ...datos, _id: pedidoId })
    assert.equal(pedido.validateSync(), undefined)
    return [pedido]
  })
}

const comprar = (headers, items, extras = {}) => fetch(base + '/pedidos', {
  method: 'POST', headers, body: JSON.stringify({ items, ...extras })
})

test('el backend sirve la compilación en todas las rutas de la tienda', async () => {
  const html = await readFile(path.join(__dirname, '../../frontend/dist/index.html'), 'utf8')
  for (const ruta of ['/', '/catalogo', '/catalogo/' + productoA, '/cuenta', '/carrito', '/mis-pedidos', '/panel-admin']) {
    const respuesta = await fetch(base + ruta)
    assert.equal(respuesta.status, 200, ruta)
    assert.match(respuesta.headers.get('content-type'), /text\/html/)
    assert.equal(await respuesta.text(), html, ruta)
  }
})

test('las seis fotos del seed se sirven desde backend/uploads', async () => {
  for (const nombre of ['memoria', 'mouse', 'procesador', 'ssd-nvme', 'ssd-sata', 'teclado']) {
    const ruta = '/uploads/seed-' + nombre + '.jpg'
    const respuesta = await fetch(base + ruta)
    assert.equal(respuesta.status, 200, ruta)
    assert.match(respuesta.headers.get('content-type'), /image\/jpeg/)
    const esperado = await readFile(path.join(__dirname, '..', ruta))
    assert.deepEqual(Buffer.from(await respuesta.arrayBuffer()), esperado)
  }
})

test('pedidos exige sesión y responde JSON en lugar de HTML', async () => {
  for (const [metodo, ruta] of [['GET', '/pedidos'], ['GET', '/pedidos/mis-pedidos'], ['POST', '/pedidos'], ['GET', '/pedidos/' + pedidoId]]) {
    const respuesta = await fetch(base + ruta, { method: metodo })
    assert.equal(respuesta.status, 401)
    assert.match(respuesta.headers.get('content-type'), /application\/json/)
  }
})

test('una cuenta admin no puede comprar ni consultar el historial de cliente', async t => {
  const headers = autenticar(t, 'admin')
  for (const [method, ruta] of [['GET', '/pedidos/mis-pedidos'], ['POST', '/pedidos']]) {
    const respuesta = await fetch(base + ruta, { method, headers })
    assert.equal(respuesta.status, 403)
  }
})

for (const estado of ['invalido', 'vencido', 'revocado']) {
  test(`las operaciones protegidas responden 401 con token ${estado}`, async t => {
    const consultarSesion = t.mock.method(Sesion, 'findOne', async () => null)
    const consultarUsuario = t.mock.method(Usuario, 'findById', () => { throw new Error('No debe consultar el usuario sin sesión válida') })
    const token = estado === 'invalido' ? 'token-invalido'
      : jwt.sign({ sub: cliente, jti: sesion }, process.env.JWT_SECRET, { expiresIn: estado === 'vencido' ? -60 : '5m' })
    const headers = { Authorization: 'Bearer ' + token }
    for (const [method, ruta] of [
      ['GET', '/auth/sesion'], ['GET', '/pedidos/mis-pedidos?pagina=2'], ['POST', '/pedidos'],
      ['GET', '/admin/pedidos'], ['PATCH', '/admin/pedidos/' + pedidoId],
      ['POST', '/productos'], ['PUT', '/productos/' + productoA], ['DELETE', '/productos/' + productoA]
    ]) {
      const respuesta = await fetch(base + ruta, { method, headers })
      assert.equal(respuesta.status, 401, method + ' ' + ruta)
      assert.equal(typeof (await respuesta.json()).mensaje, 'string')
    }
    assert.equal(consultarSesion.mock.callCount(), estado === 'revocado' ? 8 : 0)
    assert.equal(consultarUsuario.mock.callCount(), 0)
  })
}

test('crear agrupa duplicados, calcula precios en el servidor y descuenta stock', async t => {
  const headers = autenticar(t)
  const stock = inventario(t)
  const guardar = crearPedido(t)
  const respuesta = await comprar(headers, [
    { producto: productoA, cantidad: 1, precio: 0 },
    { producto: productoA, cantidad: 2 },
    { producto: productoB, cantidad: 1 }
  ], { total: 0, usuario: otroCliente })
  assert.equal(respuesta.status, 201)
  const { pedido } = await respuesta.json()
  assert.equal(pedido.usuario, cliente)
  assert.equal(pedido.estado, 'pendiente')
  assert.equal(pedido.items.length, 2)
  assert.equal(pedido.items[0].cantidad, 3)
  assert.equal(pedido.items[0].precio, 10.15)
  assert.equal(pedido.items[0].subtotal, 30.45)
  assert.equal(pedido.total, 50.55)
  assert.equal(stock.get(productoA), 2)
  assert.equal(stock.get(productoB), 2)
  assert.equal(guardar.mock.callCount(), 1)
})

test('rechaza entradas inválidas antes de consultar productos o crear pedidos', async t => {
  const headers = autenticar(t)
  const consultar = t.mock.method(Producto, 'find', () => { throw new Error('Consulta inesperada') })
  const invalidos = [[], [{ producto: 'invalido', cantidad: 1 }], [{ producto: productoA, cantidad: 0 }],
    [{ producto: productoA, cantidad: 1.5 }], [{ producto: productoA, cantidad: 100 }],
    [{ producto: productoA, cantidad: 60 }, { producto: productoA, cantidad: 40 }],
    Array.from({ length: 51 }, () => ({ producto: productoA, cantidad: 1 }))]
  for (const items of invalidos) {
    const respuesta = await comprar(headers, items)
    assert.equal(respuesta.status, 400)
  }
  assert.equal(consultar.mock.callCount(), 0)
})

test('un producto eliminado devuelve 400 sin descontar existencias', async t => {
  const headers = autenticar(t)
  const stock = inventario(t)
  const guardar = crearPedido(t)
  const respuesta = await comprar(headers, [{ producto: '000000000000000000000099', cantidad: 1 }])
  assert.equal(respuesta.status, 400)
  assert.equal(stock.get(productoA), 5)
  assert.equal(guardar.mock.callCount(), 0)
})

test('devuelve las reservas anteriores cuando otro producto no tiene stock', async t => {
  const headers = autenticar(t)
  const stock = inventario(t, [5, 0])
  const guardar = crearPedido(t)
  const respuesta = await comprar(headers, [{ producto: productoA, cantidad: 2 }, { producto: productoB, cantidad: 1 }])
  assert.equal(respuesta.status, 400)
  assert.equal(stock.get(productoA), 5)
  assert.equal(stock.get(productoB), 0)
  assert.equal(guardar.mock.callCount(), 0)
})

test('devuelve las existencias si falla el guardado del pedido', async t => {
  const headers = autenticar(t)
  const stock = inventario(t)
  t.mock.method(Pedido, 'create', async () => { throw new Error('Fallo de persistencia simulado') })
  const respuesta = await comprar(headers, [{ producto: productoA, cantidad: 2 }])
  assert.equal(respuesta.status, 500)
  assert.equal(stock.get(productoA), 5)
  assert.deepEqual(await respuesta.json(), { mensaje: 'Error interno del servidor.' })
})

test('el historial consulta exclusivamente al cliente autenticado', async t => {
  const headers = autenticar(t)
  t.mock.method(Pedido, 'find', filtro => {
    assert.deepEqual(filtro, { usuario: cliente })
    return { sort: orden => {
      assert.deepEqual(orden, { fecha: -1, _id: -1 })
      return { skip: desplazamiento => {
        assert.equal(desplazamiento, 20)
        return { limit: limite => {
          assert.equal(limite, 20)
          return { lean: async () => [{ _id: pedidoId, usuario: cliente }] }
        } }
      } }
    } }
  })
  t.mock.method(Pedido, 'countDocuments', async filtro => {
    assert.deepEqual(filtro, { usuario: cliente })
    return 21
  })
  const respuesta = await fetch(base + '/pedidos/mis-pedidos?pagina=2&usuario=' + otroCliente, { headers })
  assert.equal(respuesta.status, 200)
  assert.deepEqual(await respuesta.json(), { pedidos: [{ _id: pedidoId, usuario: cliente }], pagina: 2, limite: 20, total: 21, paginas: 2 })
})

test('un pedido ajeno responde 404 y un identificador inválido responde 400', async t => {
  const headers = autenticar(t, 'cliente', otroCliente)
  t.mock.method(Pedido, 'findOne', filtro => {
    assert.deepEqual(filtro, { _id: pedidoId, usuario: otroCliente })
    return { lean: async () => null }
  })
  const ajeno = await fetch(base + '/pedidos/' + pedidoId, { headers })
  assert.equal(ajeno.status, 404)
  const invalido = await fetch(base + '/pedidos/invalido', { headers })
  assert.equal(invalido.status, 400)
})

test('el seed elimina pedidos antes de reemplazar cuentas y productos sin acceder a MongoDB', async t => {
  const operaciones = []
  t.mock.method(mongoose, 'connect', async () => {})
  for (const modelo of [Usuario, Producto]) t.mock.method(modelo, 'init', async () => {})
  for (const [modelo, nombre] of [[Pedido, 'pedidos'], [Sesion, 'sesiones'], [Usuario, 'usuarios'], [Producto, 'productos']]) {
    t.mock.method(modelo, 'deleteMany', async filtro => {
      assert.deepEqual(filtro, {})
      operaciones.push('borrar ' + nombre)
    })
  }
  t.mock.method(Usuario, 'create', async cuentas => {
    assert.equal(cuentas.length, 2)
    operaciones.push('crear usuarios')
  })
  t.mock.method(Producto, 'create', async productos => {
    assert.equal(productos.length, 6)
    operaciones.push('crear productos')
  })
  t.mock.method(console, 'log', () => {})

  const permisoAnterior = process.env.ALLOW_SEED_RESET

  try {
    delete process.env.ALLOW_SEED_RESET

    await assert.rejects(sembrar(), /ALLOW_SEED_RESET/)
    assert.equal(operaciones.length, 0)

    process.env.ALLOW_SEED_RESET = 'true'
    await sembrar()
  } finally {
    if (permisoAnterior === undefined) {
      delete process.env.ALLOW_SEED_RESET
    } else {
      process.env.ALLOW_SEED_RESET = permisoAnterior
    }
  }

  assert.deepEqual(operaciones, ['borrar pedidos', 'borrar sesiones', 'borrar usuarios', 'crear usuarios', 'borrar productos', 'crear productos'])
})
test('el panel administrativo se sirve en produccion', async () => {
  const respuesta = await fetch(base + '/panel-admin')
  assert.equal(respuesta.status, 200)
  assert.match(respuesta.headers.get('content-type'), /text\/html/)
})

test('la API administrativa exige iniciar sesion', async () => {
  const respuesta = await fetch(base + '/admin/pedidos')
  assert.equal(respuesta.status, 401)
})

test('un cliente no puede administrar pedidos', async t => {
  const headers = autenticar(t, 'cliente')

  const listado = await fetch(base + '/admin/pedidos', { headers })
  assert.equal(listado.status, 403)

  const cambio = await fetch(base + '/admin/pedidos/' + pedidoId, {
    method: 'PATCH',
    headers,
    body: JSON.stringify({ estado: 'entregado' })
  })

  assert.equal(cambio.status, 403)
})

test('el administrador puede consultar todos los pedidos', async t => {
  const headers = autenticar(t, 'admin')

  const pedidos = [
    { _id: pedidoId, estado: 'pendiente', total: 6500 }
  ]

  t.mock.method(Pedido, 'find', () => ({
    populate: () => ({
      sort: () => ({
        lean: async () => pedidos
      })
    })
  }))

  const respuesta = await fetch(base + '/admin/pedidos', { headers })

  assert.equal(respuesta.status, 200)
  assert.deepEqual(await respuesta.json(), { pedidos })
})

for (const estado of ['pendiente', 'enviado', 'entregado']) {
  test(`el administrador puede actualizar el pedido a ${estado}`, async t => {
    const headers = autenticar(t, 'admin')

    const actualizar = t.mock.method(Pedido, 'findByIdAndUpdate', (id, datos, opciones) => {
      assert.equal(id, pedidoId)
      assert.deepEqual(datos, { estado })
      assert.deepEqual(opciones, { new: true, runValidators: true })
      const pedido = new Pedido({ estado })
      assert.equal(pedido.validateSync('estado'), undefined)

      return {
        populate: async () => ({
          _id: pedidoId,
          estado
        })
      }
    })

    const respuesta = await fetch(base + '/admin/pedidos/' + pedidoId, {
      method: 'PATCH',
      headers,
      body: JSON.stringify({ estado })
    })

    assert.equal(respuesta.status, 200)

    const datos = await respuesta.json()
    assert.equal(datos.pedido.estado, estado)
    assert.equal(actualizar.mock.callCount(), 1)
  })
}

for (const [caso, body] of [
  ['cancelado', { estado: 'cancelado' }],
  ['desconocido', { estado: 'inventado' }],
  ['ausente', {}],
  ['sin cuerpo', undefined],
  ['nulo', { estado: null }],
  ['de otro tipo', { estado: 1 }]
]) {
  test(`el administrador rechaza un estado ${caso} antes de actualizar`, async t => {
    const headers = autenticar(t, 'admin')

    const actualizar = t.mock.method(Pedido, 'findByIdAndUpdate', () => {
      throw new Error('Actualizacion inesperada')
    })

    const respuesta = await fetch(base + '/admin/pedidos/' + pedidoId, {
      method: 'PATCH',
      headers,
      body: JSON.stringify(body)
    })

    assert.equal(respuesta.status, 400)
    assert.deepEqual(await respuesta.json(), { mensaje: 'Estado de pedido inválido.' })
    assert.equal(actualizar.mock.callCount(), 0)
  })
}

const mongoose = require('mongoose')
const Producto = require('../models/Producto')
const Pedido = require('../models/Pedido')
const { invalida } = require('../middlewares/imagen')

const { isObjectIdOrHexString } = mongoose
const MAX_PRODUCTOS = 50
const MAX_CANTIDAD = 99
const redondear = valor => Math.round((valor + Number.EPSILON) * 100) / 100
const pausa = ms => new Promise(resolver => setTimeout(resolver, ms))

// Se desactiva si el servidor MongoDB no admite transacciones (una instalación local sin replica set).
let transacciones = true

// Del cuerpo solo se leen ids y cantidades: nunca precios ni totales enviados por el cliente.
function leerCarrito(body) {
  const items = body?.items
  if (!Array.isArray(items) || !items.length || items.length > MAX_PRODUCTOS) {
    throw invalida(`El pedido debe incluir entre 1 y ${MAX_PRODUCTOS} productos.`)
  }
  const cantidades = new Map()
  for (const item of items) {
    const valido = item && typeof item.producto === 'string' && isObjectIdOrHexString(item.producto) &&
      Number.isInteger(item.cantidad) && item.cantidad >= 1
    if (!valido) throw invalida('Cada producto necesita un identificador válido y una cantidad entera mayor que cero.')
    const id = item.producto.toLowerCase()
    const cantidad = (cantidades.get(id) || 0) + item.cantidad
    if (cantidad > MAX_CANTIDAD) throw invalida(`Puedes pedir hasta ${MAX_CANTIDAD} unidades de cada producto.`)
    cantidades.set(id, cantidad)
  }
  return cantidades
}

// Descuenta el stock y crea el pedido. Si algo falla lanza un error; quien llama decide cómo deshacer lo hecho.
async function procesar(cantidades, usuarioId, session, reservas) {
  const opciones = session ? { session } : {}
  // Precio, nombre y existencias salen de la base de datos, no del navegador.
  const productos = await Producto.find({ _id: { $in: [...cantidades.keys()] } }, null, opciones).lean()
  if (productos.length !== cantidades.size) throw invalida('Uno de los productos ya no existe. Actualiza tu carrito.')
  for (const producto of productos) {
    const cantidad = cantidades.get(String(producto._id))
    // El filtro stock >= cantidad hace atómico el descuento: dos compras simultáneas no dejan stock negativo.
    const { modifiedCount } = await Producto.updateOne(
      { _id: producto._id, stock: { $gte: cantidad } }, { $inc: { stock: -cantidad } }, opciones)
    if (modifiedCount !== 1) throw invalida(`No hay existencias suficientes de ${producto.nombre}. Actualiza tu carrito.`)
    reservas.push({ id: producto._id, cantidad })
  }
  const items = productos.map(producto => {
    const cantidad = cantidades.get(String(producto._id))
    return { producto: producto._id, nombre: producto.nombre, imagen: producto.imagen, precio: producto.precio,
      cantidad, subtotal: redondear(producto.precio * cantidad) }
  })
  // Total = suma de precio real × cantidad, redondeada una sola vez al final.
  const total = redondear(items.reduce((suma, item) => suma + item.precio * item.cantidad, 0))
  if (!(total >= 0.01)) throw invalida('El total del pedido debe ser de al menos RD$ 0.01.')
  const [pedido] = await Pedido.create([{ usuario: usuarioId, items, total }], opciones)
  return pedido
}

// Con transacción, MongoDB deshace todo por sí mismo si algo falla, incluso si el servidor se cae a mitad.
async function conTransaccion(cantidades, usuarioId) {
  const session = await mongoose.startSession()
  try {
    let pedido
    await session.withTransaction(async () => {
      pedido = await procesar(cantidades, usuarioId, session, [])
    })
    return pedido
  } finally {
    await session.endSession()
  }
}

// Devuelve el stock reservado y reintenta cada producto hasta cinco veces si la base de datos falla.
async function devolverStock(reservas) {
  const pendientes = [...reservas]
  for (let intento = 1; intento <= 5 && pendientes.length; intento++) {
    for (const reserva of [...pendientes]) {
      try {
        await Producto.updateOne({ _id: reserva.id }, { $inc: { stock: reserva.cantidad } })
        pendientes.splice(pendientes.indexOf(reserva), 1)
      } catch { /* se reintenta en la siguiente vuelta */ }
    }
    if (pendientes.length) await pausa(100 * intento)
  }
  if (pendientes.length) console.error('STOCK SIN DEVOLVER, corrígelo a mano:', JSON.stringify(pendientes))
}

// Alternativa para MongoDB sin replica set: reserva atómica y devolución con reintentos.
async function sinTransaccion(cantidades, usuarioId) {
  const reservas = []
  try {
    return await procesar(cantidades, usuarioId, null, reservas)
  } catch (error) {
    await devolverStock(reservas)
    throw error
  }
}

async function registrarPedido(cantidades, usuarioId) {
  if (transacciones) {
    try {
      return await conTransaccion(cantidades, usuarioId)
    } catch (error) {
      if (!/replica set|mongos/i.test(error.message)) throw error
      transacciones = false
      console.warn('Este MongoDB no admite transacciones: se usa reserva atómica con devolución de stock.')
    }
  }
  return sinTransaccion(cantidades, usuarioId)
}

async function crear(req, res) {
  const cantidades = leerCarrito(req.body)
  let pedido
  try {
    pedido = await registrarPedido(cantidades, req.usuario._id)
  } catch (error) {
    if (error.name === 'ValidationError') throw invalida('Revisa los datos del pedido.')
    throw error
  }
  res.status(201).json({ pedido })
}

// Paginación: el historial completo es accesible pidiendo páginas sucesivas.
function leerPagina(query) {
  const entrada = { pagina: query.pagina ?? '1', limite: query.limite ?? '20' }
  const pagina = typeof entrada.pagina === 'string' && /^\d+$/.test(entrada.pagina) ? Number(entrada.pagina) : NaN
  const limite = typeof entrada.limite === 'string' && /^\d+$/.test(entrada.limite) ? Number(entrada.limite) : NaN
  if (!(pagina >= 1 && pagina <= 100000 && limite >= 1 && limite <= 100)) {
    throw invalida('Revisa la paginación: pagina desde 1 y limite entre 1 y 100.')
  }
  return { pagina, limite }
}

async function paginar(filtro, query, poblar) {
  const { pagina, limite } = leerPagina(query)
  let consulta = Pedido.find(filtro).sort({ fecha: -1, _id: -1 }).skip((pagina - 1) * limite).limit(limite)
  if (poblar) consulta = consulta.populate('usuario', 'nombre email')
  const [pedidos, total] = await Promise.all([consulta.lean(), Pedido.countDocuments(filtro)])
  return { pedidos, pagina, limite, total, paginas: Math.max(1, Math.ceil(total / limite)) }
}

// Historial del cliente: el filtro por usuario garantiza que solo vea sus propios pedidos.
async function misPedidos(req, res) {
  res.json(await paginar({ usuario: req.usuario._id }, req.query, false))
}

// Listado del administrador, con filtro opcional por estado.
async function listarTodos(req, res) {
  const filtro = {}
  if (req.query.estado !== undefined) {
    if (typeof req.query.estado !== 'string' || !Pedido.ESTADOS.includes(req.query.estado)) {
      throw invalida('El estado debe ser pendiente, enviado o entregado.')
    }
    filtro.estado = req.query.estado
  }
  res.json(await paginar(filtro, req.query, true))
}

async function detalle(req, res) {
  if (!isObjectIdOrHexString(req.params.id)) throw invalida('El identificador del pedido no es válido.')
  // El cliente solo accede a sus pedidos; uno ajeno responde 404, igual que uno inexistente.
  const filtro = req.usuario.rol === 'admin' ? { _id: req.params.id } : { _id: req.params.id, usuario: req.usuario._id }
  const pedido = await Pedido.findOne(filtro).lean()
  if (!pedido) throw Object.assign(new Error('Pedido no encontrado.'), { status: 404 })
  res.json({ pedido })
}

async function cambiarEstado(req, res) {
  if (!isObjectIdOrHexString(req.params.id)) throw invalida('El identificador del pedido no es válido.')
  const estado = req.body?.estado
  if (typeof estado !== 'string' || !Pedido.ESTADOS.includes(estado) || Object.keys(req.body).length !== 1) {
    throw invalida('Envía solo el campo estado: pendiente, enviado o entregado.')
  }
  const pedido = await Pedido.findByIdAndUpdate(req.params.id, { $set: { estado } }, { new: true, runValidators: true }).lean()
  if (!pedido) throw Object.assign(new Error('Pedido no encontrado.'), { status: 404 })
  res.json({ pedido })
}

module.exports = { crear, misPedidos, listarTodos, detalle, cambiarEstado }

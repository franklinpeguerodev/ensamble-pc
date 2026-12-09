const { isObjectIdOrHexString } = require('mongoose')
const Producto = require('../models/Producto')
const Pedido = require('../models/Pedido')
const { invalida } = require('../middlewares/imagen')

const MAX_PRODUCTOS = 50
const MAX_CANTIDAD = 99
// Los importes se suman en centavos enteros para evitar errores de coma flotante.
const centavos = valor => Math.round(valor * 100)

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

async function devolverStock(reservas) {
  if (!reservas.length) return
  try {
    await Producto.bulkWrite(reservas.map(({ id, cantidad }) => ({
      updateOne: { filter: { _id: id }, update: { $inc: { stock: cantidad } } }
    })))
  } catch (error) {
    console.error('No se pudo devolver el stock reservado:', error.message)
  }
}

async function crear(req, res) {
  const cantidades = leerCarrito(req.body)
  // Precio, nombre y existencias salen de la base de datos, no del navegador.
  const productos = await Producto.find({ _id: { $in: [...cantidades.keys()] } }).lean()
  if (productos.length !== cantidades.size) {
    return res.status(409).json({ mensaje: 'Uno de los productos ya no existe. Actualiza tu carrito.' })
  }
  const reservas = []
  let pedido
  try {
    for (const producto of productos) {
      const cantidad = cantidades.get(String(producto._id))
      // El filtro stock >= cantidad hace atómico el descuento: dos compras simultáneas no pueden dejar stock negativo.
      const { modifiedCount } = await Producto.updateOne(
        { _id: producto._id, stock: { $gte: cantidad } }, { $inc: { stock: -cantidad } })
      if (modifiedCount !== 1) {
        throw Object.assign(new Error(`No hay existencias suficientes de ${producto.nombre}. Actualiza tu carrito.`), { conflicto: true })
      }
      reservas.push({ id: producto._id, cantidad })
    }
    const items = productos.map(producto => {
      const cantidad = cantidades.get(String(producto._id))
      return { producto: producto._id, nombre: producto.nombre, imagen: producto.imagen, precio: producto.precio,
        cantidad, subtotal: centavos(producto.precio) * cantidad / 100 }
    })
    const total = items.reduce((suma, item) => suma + centavos(item.precio) * item.cantidad, 0) / 100
    pedido = await Pedido.create({ usuario: req.usuario._id, items, total })
  } catch (error) {
    // Si algo falla a mitad del proceso, el stock descontado vuelve al producto.
    await devolverStock(reservas)
    if (error.conflicto) return res.status(409).json({ mensaje: error.message })
    if (error.name === 'ValidationError') throw invalida('Revisa los datos del pedido.')
    throw error
  }
  res.status(201).json({ pedido })
}

// El filtro por usuario garantiza que cada cliente solo vea sus propios pedidos.
async function listar(req, res) {
  const pedidos = await Pedido.find({ usuario: req.usuario._id }).sort({ fecha: -1 }).limit(100).lean()
  res.json({ pedidos })
}

async function detalle(req, res) {
  if (!isObjectIdOrHexString(req.params.id)) throw invalida('El identificador del pedido no es válido.')
  const pedido = await Pedido.findOne({ _id: req.params.id, usuario: req.usuario._id }).lean()
  // Un pedido ajeno responde 404, igual que uno inexistente, para no revelar que existe.
  if (!pedido) throw Object.assign(new Error('Pedido no encontrado.'), { status: 404 })
  res.json({ pedido })
}

module.exports = { crear, listar, detalle }

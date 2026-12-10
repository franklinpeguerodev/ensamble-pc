const mongoose = require('mongoose')

const ESTADOS = ['pendiente', 'enviado', 'entregado']

// Copia los datos del producto al comprar: el historial no cambia si luego se edita o elimina el producto.
const itemSchema = new mongoose.Schema({
  producto: { type: mongoose.Schema.Types.ObjectId, ref: 'Producto', required: true },
  nombre: { type: String, required: true },
  imagen: { type: String, required: true },
  precio: { type: Number, required: true, min: 0 },
  cantidad: { type: Number, required: true, min: 1, validate: Number.isSafeInteger },
  subtotal: { type: Number, required: true, min: 0 }
}, { _id: false })

const pedidoSchema = new mongoose.Schema({
  usuario: { type: mongoose.Schema.Types.ObjectId, ref: 'Usuario', required: true, immutable: true },
  items: { type: [itemSchema], validate: valor => valor.length > 0 },
  total: { type: Number, required: true, min: 0.01 },
  estado: { type: String, enum: ESTADOS, default: 'pendiente' },
  fecha: { type: Date, default: Date.now, immutable: true }
}, { versionKey: false })

// Acelera el historial de cada cliente y el listado del administrador, del más reciente al más antiguo.
pedidoSchema.index({ usuario: 1, fecha: -1 })
pedidoSchema.index({ fecha: -1 })

const Pedido = mongoose.model('Pedido', pedidoSchema)
Pedido.ESTADOS = ESTADOS
module.exports = Pedido

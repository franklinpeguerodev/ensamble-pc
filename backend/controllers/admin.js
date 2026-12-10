const Pedido = require('../models/Pedido')
const { isObjectIdOrHexString } = require('mongoose')

// Listar todos los pedidos para el administrador
async function listarPedidos(req, res) {
  const pedidos = await Pedido.find()
    .populate('usuario', 'nombre email')
    .sort({ fecha: -1 })
    .lean()

  res.json({ pedidos })
}

// Actualizar el estado de un pedido
async function actualizarEstado(req, res) {
  const { id } = req.params
  const { estado } = req.body

  const estadosValidos = [
    'pendiente',
    'enviado',
    'entregado',
    'cancelado'
  ]

  if (!isObjectIdOrHexString(id)) {
    return res.status(400).json({
      mensaje: 'ID de pedido inválido.'
    })
  }

  if (!estadosValidos.includes(estado)) {
    return res.status(400).json({
      mensaje: 'Estado de pedido inválido.'
    })
  }

  const pedido = await Pedido.findByIdAndUpdate(
    id,
    { estado },
    { new: true, runValidators: true }
  ).populate('usuario', 'nombre email')

  if (!pedido) {
    return res.status(404).json({
      mensaje: 'Pedido no encontrado.'
    })
  }

  res.json({
    mensaje: 'Estado actualizado correctamente.',
    pedido
  })
}

module.exports = { listarPedidos, actualizarEstado }
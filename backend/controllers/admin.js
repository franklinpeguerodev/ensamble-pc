const Pedido = require('../models/Pedido')

// Listar todos los pedidos para el administrador
async function listarPedidos(req, res) {
  const pedidos = await Pedido.find()
    .populate('usuario', 'nombre email')
    .sort({ fecha: -1 })
    .lean()

  res.json({ pedidos })
}

module.exports = { listarPedidos }
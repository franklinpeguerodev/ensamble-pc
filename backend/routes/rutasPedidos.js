const router = require('express').Router()
const { autenticar, exigirRol } = require('../middlewares/auth')
const pedidos = require('../controllers/gestionPedidos')

// Comprar y consultar el historial es exclusivo de las cuentas de cliente.
router.use(autenticar, exigirRol('cliente'))
router.post('/', pedidos.crear)
router.get('/', pedidos.listar)
router.get('/:id', pedidos.detalle)

module.exports = router

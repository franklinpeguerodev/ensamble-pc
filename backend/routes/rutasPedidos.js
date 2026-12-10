const router = require('express').Router()
const { autenticar, exigirRol } = require('../middlewares/auth')
const pedidos = require('../controllers/gestionPedidos')

router.use(autenticar)
// Cliente: comprar y consultar su propio historial. /mis-pedidos va antes de /:id para no confundirse con un id.
router.post('/', exigirRol('cliente'), pedidos.crear)
router.get('/mis-pedidos', exigirRol('cliente'), pedidos.misPedidos)
// Administrador: ver todos los pedidos y cambiar su estado.
router.get('/', exigirRol('admin'), pedidos.listarTodos)
router.get('/:id', pedidos.detalle)
router.put('/:id/estado', exigirRol('admin'), pedidos.cambiarEstado)

module.exports = router

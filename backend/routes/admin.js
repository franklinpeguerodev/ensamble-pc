const router = require('express').Router()
const { autenticar, exigirRol } = require('../middlewares/auth')
const admin = require('../controllers/admin')

// Rutas exclusivas del administrador
router.use(autenticar, exigirRol('admin'))

router.get('/pedidos', admin.listarPedidos)
router.patch('/pedidos/:id', admin.actualizarEstado)
module.exports = router
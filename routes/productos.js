const router = require('express').Router()
const { autenticar, exigirRol } = require('../middlewares/auth')
const { recibirImagen } = require('../middlewares/imagen')
const productos = require('../controllers/productos')

router.get('/', productos.listar)
router.get('/:id', productos.detalle)
router.post('/', autenticar, exigirRol('admin'), recibirImagen, productos.crear)
router.put('/:id', autenticar, exigirRol('admin'), recibirImagen, productos.actualizar)
router.delete('/:id', autenticar, exigirRol('admin'), productos.eliminar)

module.exports = router

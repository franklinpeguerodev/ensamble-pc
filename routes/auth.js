const router = require('express').Router()
const { registrar, ingresar, salir, perfil } = require('../controllers/auth')
const { autenticar } = require('../middlewares/auth')

router.post('/registro', registrar)
router.post('/login', ingresar)
router.post('/logout', autenticar, salir)
router.get('/sesion', autenticar, (req, res) => res.json({ usuario: perfil(req.usuario) }))
module.exports = router

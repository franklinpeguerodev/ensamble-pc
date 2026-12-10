require('dotenv').config()
const express = require('express')
const mongoose = require('mongoose')
const path = require('node:path')
const Usuario = require('./models/Usuario')
const Sesion = require('./models/Sesion')
const Producto = require('./models/Producto')
const Pedido = require('./models/Pedido')
const { carpeta } = require('./middlewares/imagen')
const app = express()
app.use(express.json())
app.use('/auth', require('./routes/auth'))
app.use('/admin', require('./routes/admin'))
app.use('/productos', require('./routes/productos'))
app.use('/productos', (req, res) => res.status(404).json({ mensaje: 'Ruta de productos no encontrada.' }))
app.use('/pedidos', require('./routes/rutasPedidos'))
app.use('/pedidos', (req, res) => res.status(404).json({ mensaje: 'Ruta de pedidos no encontrada.' }))
app.use('/uploads', express.static(carpeta, { fallthrough: false, dotfiles: 'deny', setHeaders(res) {
  res.set('X-Content-Type-Options', 'nosniff')
} }))
app.use(express.static(path.join(__dirname, '../frontend/dist')))
app.get(['/', '/catalogo', '/catalogo/:id', '/cuenta', '/carrito', '/mis-pedidos', '/panel-admin'], (req, res) => {
  res.sendFile(path.join(__dirname, '../frontend/dist/index.html'))
})
app.use((error, req, res, next) => {
  if (res.headersSent) return next(error)
  const status = error.name === 'MulterError' ? 400 : error.status || 500
  const mensaje = error.name === 'MulterError'
    ? 'Revisa el formulario: un archivo imagen JPEG, PNG o WebP de hasta 2 MiB y cinco campos de texto.'
    : status === 404 ? 'Recurso no encontrado.' : status === 400 ? error.message : 'Solicitud inválida.'
  res.status(status).json({ mensaje: status < 500 ? mensaje : 'Error interno del servidor.' })
})

async function iniciar() {
  if (!process.env.JWT_SECRET) throw new Error('Configura JWT_SECRET en backend/.env.')
  await mongoose.connect(process.env.MONGODB_URI)
  await Usuario.init()
  await Sesion.init()
  await Producto.init()
  await Pedido.init()
  const puerto = process.env.PORT || 3000
  return app.listen(puerto, () => console.log('Tienda disponible en http://localhost:' + puerto))
}
if (require.main === module) iniciar().catch(error => { console.error(error.message); process.exit(1) })
module.exports = { app, iniciar }

require('dotenv').config()
const express = require('express')
const mongoose = require('mongoose')
const path = require('node:path')
const Usuario = require('./models/Usuario')
const Sesion = require('./models/Sesion')
const app = express()
app.use(express.json())
app.use('/auth', require('./routes/auth'))
app.use(express.static(path.join(__dirname, '../frontend/dist')))
app.use((error, req, res, next) => {
  if (res.headersSent) return next(error)
  const status = error.status || 500
  res.status(status).json({ mensaje: status < 500 ? 'Solicitud inválida.' : 'Error interno del servidor.' })
})

async function iniciar() {
  if (!process.env.JWT_SECRET) throw new Error('Configura JWT_SECRET en backend/.env.')
  await mongoose.connect(process.env.MONGODB_URI)
  await Usuario.init()
  await Sesion.init()
  const puerto = process.env.PORT || 3000
  app.listen(puerto, () => console.log('Tienda disponible en http://localhost:' + puerto))
}
iniciar().catch(error => { console.error(error.message); process.exit(1) })

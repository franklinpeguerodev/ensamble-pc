require('dotenv').config()
const express = require('express')
const mongoose = require('mongoose')
const path = require('node:path')
const app = express()
app.use(express.json())
app.use(express.static(path.join(__dirname, '../frontend/dist')))

async function iniciar() {
  await mongoose.connect(process.env.MONGODB_URI)
  const puerto = process.env.PORT || 3000
  app.listen(puerto, () => console.log('Tienda disponible en http://localhost:' + puerto))
}
iniciar().catch(error => { console.error(error.message); process.exit(1) })

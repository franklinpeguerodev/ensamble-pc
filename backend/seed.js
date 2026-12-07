require('dotenv').config()
const mongoose = require('mongoose')
const Usuario = require('./models/Usuario')

async function sembrar() {
  await mongoose.connect(process.env.MONGODB_URI)
  await Usuario.init()
  await Usuario.deleteMany({})
  await Usuario.create([
    { nombre: 'Administrador', email: 'admin@tienda.test', password: 'AdminDemo123', rol: 'admin' },
    { nombre: 'Cliente', email: 'cliente@tienda.test', password: 'ClienteDemo123', rol: 'cliente' }
  ])
  console.log('Cuentas de prueba creadas.')
}
sembrar().catch(error => { console.error(error.message); process.exitCode = 1 }).finally(() => mongoose.disconnect())

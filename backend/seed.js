require('dotenv').config()
const mongoose = require('mongoose')
const Usuario = require('./models/Usuario')
const Sesion = require('./models/Sesion')
const Producto = require('./models/Producto')
const Pedido = require('./models/Pedido')
const { access } = require('node:fs/promises')
const path = require('node:path')

// Datos para el seed
const productos = [
  { _id: '000000000000000000000001', nombre: 'Procesador AMD Ryzen 5 1600',
    descripcion: 'Procesador de escritorio para un ensamble de estudio y trabajo. Verifica la compatibilidad de la placa base y su BIOS antes de instalarlo.',
    precio: 6500, categoria: 'Componentes', stock: 8, imagen: '/uploads/seed-procesador.jpg' },
  { _id: '000000000000000000000002', nombre: 'Memoria Crucial Ballistix DDR4 8 GB',
    descripcion: 'Módulo de memoria de escritorio DDR4-2400 con disipador. Comprueba que tu placa admita memoria DDR4 de formato UDIMM.',
    precio: 1800, categoria: 'Componentes', stock: 16, imagen: '/uploads/seed-memoria.jpg' },
  { _id: '000000000000000000000003', nombre: 'SSD Samsung 850 PRO 512 GB',
    descripcion: 'Unidad de estado sólido SATA de 2.5 pulgadas para el sistema operativo, aplicaciones y archivos de tu PC.',
    precio: 3900, categoria: 'Almacenamiento', stock: 12, imagen: '/uploads/seed-ssd-sata.jpg' },
  { _id: '000000000000000000000004', nombre: 'SSD Samsung 960 EVO NVMe 500 GB',
    descripcion: 'Unidad SSD de 500 GB en formato M.2 NVMe. Requiere una ranura compatible en la placa base.',
    precio: 4500, categoria: 'Almacenamiento', stock: 10, imagen: '/uploads/seed-ssd-nvme.jpg' },
  { _id: '000000000000000000000005', nombre: 'Teclado USB compacto',
    descripcion: 'Teclado compacto con conexión USB para escritorio y distribución japonesa con caracteres latinos.',
    precio: 950, categoria: 'Accesorios', stock: 20, imagen: '/uploads/seed-teclado.jpg' },
  { _id: '000000000000000000000006', nombre: 'Mouse inalámbrico Bluetooth',
    descripcion: 'Mouse inalámbrico para trabajar y estudiar con comodidad. Requiere un equipo con conectividad Bluetooth compatible.',
    precio: 750, categoria: 'Accesorios', stock: 24, imagen: '/uploads/seed-mouse.jpg' }
].map(producto => ({ ...producto, fechaCreacion: new Date('2026-12-01T12:00:00.000Z') }))

async function sembrar() {
  if (process.env.NODE_ENV === 'production') {
    throw new Error('No se permite ejecutar el seed en producción.')
  }

  if (process.env.ALLOW_SEED_RESET !== 'true') {
    throw new Error('El seed elimina datos. Configura ALLOW_SEED_RESET=true únicamente en una base de pruebas.')
  }
  // Comprobar el ZIP antes de reemplazar datos. El seed no descarga las fotos.
  for (const producto of productos) await access(path.join(__dirname, producto.imagen))
  await mongoose.connect(process.env.MONGODB_URI)
  await Usuario.init()
  await Producto.init()
  // Los pedidos se eliminan antes que las cuentas y los productos a los que pertenecen.
  await Pedido.deleteMany({})
  await Sesion.deleteMany({})
  await Usuario.deleteMany({})
  await Usuario.create([
    { nombre: 'Administrador', email: 'admin@tienda.test', password: 'AdminDemo123', rol: 'admin' },
    { nombre: 'Cliente', email: 'cliente@tienda.test', password: 'ClienteDemo123', rol: 'cliente' }
  ])
  await Producto.deleteMany({})
  await Producto.create(productos)
  console.log('Pedidos de prueba eliminados.')
  console.log('Cuentas de prueba creadas.')
  console.log('Seis productos de prueba creados con fotos locales.')
}
if (require.main === module) sembrar().catch(error => { console.error(error.message); process.exitCode = 1 }).finally(() => mongoose.disconnect())
module.exports = { sembrar }

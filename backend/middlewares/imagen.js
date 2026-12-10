const multer = require('multer')
const path = require('node:path')
const { randomUUID } = require('node:crypto')
const { mkdir, writeFile, unlink } = require('node:fs/promises')
const Pedido = require('../models/Pedido')
const Producto = require('../models/Producto')

const carpeta = path.join(__dirname, '../uploads')
const tipos = { 'image/jpeg': 'jpg', 'image/png': 'png', 'image/webp': 'webp' }
const invalida = mensaje => Object.assign(new Error(mensaje), { status: 400 })

const recibirImagen = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 2 * 1024 * 1024, files: 1, fields: 5, parts: 6, fieldSize: 20000 },
  fileFilter(req, archivo, callback) {
    callback(tipos[archivo.mimetype] ? null : invalida('Usa una imagen JPEG, PNG o WebP de hasta 2 MiB.'), true)
  }
}).single('imagen')

function validarImagen(archivo) {
  const b = archivo.buffer
  const jpeg = b.length > 4 && b[0] === 0xff && b[1] === 0xd8 && b[2] === 0xff &&
    b[b.length - 2] === 0xff && b[b.length - 1] === 0xd9
  const png = b.length >= 33 && b.subarray(0, 8).equals(Buffer.from('89504e470d0a1a0a', 'hex')) &&
    b.toString('ascii', 12, 16) === 'IHDR' && b.toString('ascii', b.length - 8, b.length - 4) === 'IEND'
  const webp = b.length >= 20 && b.toString('ascii', 0, 4) === 'RIFF' &&
    b.toString('ascii', 8, 12) === 'WEBP' && b.readUInt32LE(4) === b.length - 8 &&
    ['VP8 ', 'VP8L', 'VP8X'].includes(b.toString('ascii', 12, 16))
  if (!({ 'image/jpeg': jpeg, 'image/png': png, 'image/webp': webp })[archivo.mimetype]) {
    throw invalida('El contenido del archivo no corresponde a una imagen JPEG, PNG o WebP válida.')
  }
}

async function guardarImagen(archivo) {
  validarImagen(archivo)
  await mkdir(carpeta, { recursive: true })
  const nombre = randomUUID() + '.' + tipos[archivo.mimetype]
  await writeFile(path.join(carpeta, nombre), archivo.buffer, { flag: 'wx' })
  return '/uploads/' + nombre
}

async function borrarImagen(ruta) {
  // Solo se borran archivos creados por la API; las fotos del seed viajan en el ZIP.
  if (!/^\/uploads\/[a-f0-9]{8}-[a-f0-9]{4}-4[a-f0-9]{3}-[89ab][a-f0-9]{3}-[a-f0-9]{12}\.(jpg|png|webp)$/.test(ruta)) return
  try {
    // Los pedidos guardan la ruta original, aunque después cambie o se elimine el producto.
    // Si la consulta falla, el catch conserva el archivo antes que romper el historial.
    if (await Pedido.exists({ 'items.imagen': ruta }) || await Producto.exists({ imagen: ruta })) return
    await unlink(path.join(carpeta, path.basename(ruta)))
  } catch (error) {
    if (error.code !== 'ENOENT') console.error('No se pudo eliminar una imagen:', error.message)
  }
}

module.exports = { recibirImagen, guardarImagen, borrarImagen, carpeta, invalida }

const { isObjectIdOrHexString } = require('mongoose')
const Producto = require('../models/Producto')
const { guardarImagen, borrarImagen, invalida } = require('../middlewares/imagen')

const escapar = texto => texto.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
// El precio se guarda en centavos exactos: mínimo 0.01 y como máximo dos decimales.
const precioValido = numero => numero >= 0.01 && Math.abs(numero * 100 - Math.round(numero * 100)) < 1e-6

async function listar(req, res) {
  const filtro = {}
  for (const [clave, limite] of [['buscar', 120], ['categoria', 80]]) {
    const valor = req.query[clave]
    if (valor === undefined) continue
    if (typeof valor !== 'string' || valor.length > limite) throw invalida('Revisa los filtros de búsqueda.')
    if (valor.trim()) filtro[clave === 'buscar' ? 'nombre' : 'categoria'] = {
      $regex: clave === 'buscar' ? escapar(valor.trim()) : '^' + escapar(valor.trim()) + '$', $options: 'i'
    }
  }
  const [productos, categorias] = await Promise.all([
    Producto.find(filtro).sort({ nombre: 1 }).lean(), Producto.distinct('categoria')
  ])
  res.json({ productos, categorias: categorias.sort((a, b) => a.localeCompare(b, 'es')) })
}

async function buscarProducto(id) {
  if (!isObjectIdOrHexString(id)) throw invalida('El identificador del producto no es válido.')
  const producto = await Producto.findById(id)
  if (!producto) throw Object.assign(new Error('Producto no encontrado.'), { status: 404 })
  return producto
}

async function detalle(req, res) {
  res.json({ producto: await buscarProducto(req.params.id) })
}

function datosProducto(req, crear) {
  const campos = ['nombre', 'descripcion', 'precio', 'categoria', 'stock']
  const entrada = req.body || {}
  if (Object.keys(entrada).some(clave => !campos.includes(clave))) {
    throw invalida('Envía solo nombre, descripcion, precio, categoria y stock; imagen debe ser un archivo.')
  }
  const datos = {}
  for (const campo of campos) {
    if (entrada[campo] === undefined && !crear) continue
    const valor = entrada[campo]
    if (['precio', 'stock'].includes(campo)) {
      const numerico = typeof valor === 'number' || (req.is('multipart/form-data') &&
        typeof valor === 'string' && /^\d+(\.\d+)?$/.test(valor))
      const numero = numerico ? Number(valor) : NaN
      if (!Number.isFinite(numero) || (campo === 'precio' ? !precioValido(numero) : !Number.isSafeInteger(numero) || numero < 0)) {
        throw invalida('El precio debe ser de al menos 0.01 con máximo dos decimales, y el stock un entero no negativo.')
      }
      datos[campo] = numero
    } else {
      const limite = { nombre: 120, descripcion: 5000, categoria: 80 }[campo]
      if (typeof valor !== 'string' || !valor.trim() || valor.trim().length > limite) {
        throw invalida('Revisa nombre (hasta 120 caracteres), descripción (5000) y categoría (80); no pueden estar vacíos.')
      }
      datos[campo] = valor.trim()
    }
  }
  if (!crear && !Object.keys(datos).length && !req.file) throw invalida('Envía al menos un campo para actualizar.')
  return datos
}

async function guardar(req, res, producto, crear) {
  const datos = datosProducto(req, crear)
  if (crear && !req.file) throw invalida('Sube la foto en el campo imagen del formulario multipart/form-data.')
  const anterior = producto.imagen
  let nueva
  try {
    if (req.file) nueva = await guardarImagen(req.file)
    producto.set({ ...datos, ...(nueva ? { imagen: nueva } : {}) })
    await producto.save()
  } catch (error) {
    if (nueva) await borrarImagen(nueva)
    if (error.name === 'ValidationError') throw invalida('Revisa los datos del producto.')
    throw error
  }
  if (nueva && anterior) await borrarImagen(anterior)
  res.status(crear ? 201 : 200).json({ producto })
}

async function crear(req, res) {
  await guardar(req, res, new Producto(), true)
}

async function actualizar(req, res) {
  await guardar(req, res, await buscarProducto(req.params.id), false)
}

async function eliminar(req, res) {
  const producto = await buscarProducto(req.params.id)
  await producto.deleteOne()
  await borrarImagen(producto.imagen)
  res.json({ mensaje: 'Producto eliminado.' })
}

module.exports = { listar, detalle, crear, actualizar, eliminar }

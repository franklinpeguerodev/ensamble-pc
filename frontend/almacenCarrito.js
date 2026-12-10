import { useSyncExternalStore } from 'react'

// El carrito vive en localStorage como una lista de líneas. Los precios guardados solo sirven para mostrar:
// el servidor los ignora y calcula el total con los precios de la base de datos.
export const LIMITE = 99
const MAX_PRODUCTOS = 50
const CLAVE = 'carrito'
const EVENTO = 'carrito-cambio'

const centavos = valor => Math.round(valor * 100)

// Descarta cualquier dato manipulado o dañado en localStorage.
function analizar(texto) {
  try {
    const datos = JSON.parse(texto)
    if (!Array.isArray(datos)) return []
    return datos.filter(linea => linea && /^[a-f0-9]{24}$/i.test(linea.id) &&
      typeof linea.nombre === 'string' && typeof linea.imagen === 'string' &&
      Number.isFinite(linea.precio) && linea.precio > 0 &&
      Number.isInteger(linea.stock) && linea.stock >= 0 &&
      Number.isInteger(linea.cantidad) && linea.cantidad >= 1 && linea.cantidad <= LIMITE).slice(0, MAX_PRODUCTOS)
  } catch {
    return []
  }
}

// useSyncExternalStore exige devolver el mismo arreglo mientras el contenido no cambie.
let crudo
let lineas = []
function leer() {
  let actual = null
  try {
    actual = localStorage.getItem(CLAVE)
  } catch { /* almacenamiento bloqueado por el navegador */ }
  if (actual !== crudo) {
    crudo = actual
    lineas = analizar(actual)
  }
  return lineas
}

function escribir(nuevas) {
  try {
    localStorage.setItem(CLAVE, JSON.stringify(nuevas))
  } catch { /* sin espacio o almacenamiento bloqueado */ }
  // El evento "storage" solo avisa a otras pestañas; este avisa a la actual.
  window.dispatchEvent(new Event(EVENTO))
}

function suscribir(aviso) {
  window.addEventListener('storage', aviso)
  window.addEventListener(EVENTO, aviso)
  return () => {
    window.removeEventListener('storage', aviso)
    window.removeEventListener(EVENTO, aviso)
  }
}

export function useCarrito() {
  return useSyncExternalStore(suscribir, leer, () => [])
}

const linea = (producto, cantidad) => ({ id: producto._id, nombre: producto.nombre, imagen: producto.imagen,
  precio: producto.precio, stock: producto.stock, cantidad })

export function agregarAlCarrito(producto, cantidad = 1) {
  const actuales = leer()
  const existente = actuales.find(l => l.id === producto._id)
  if (!existente && actuales.length >= MAX_PRODUCTOS) return false
  const nueva = Math.min((existente?.cantidad || 0) + cantidad, producto.stock, LIMITE)
  if (nueva < 1 || nueva === existente?.cantidad) return false
  escribir(existente ? actuales.map(l => l.id === producto._id ? linea(producto, nueva) : l) : [...actuales, linea(producto, nueva)])
  return true
}

export function cambiarCantidad(id, cantidad) {
  escribir(leer().map(l => l.id === id ? { ...l, cantidad: Math.max(1, Math.min(cantidad, l.stock, LIMITE)) } : l))
}

export const quitarDelCarrito = id => escribir(leer().filter(l => l.id !== id))
export const vaciarCarrito = () => escribir([])

export const totalCarrito = items => items.reduce((suma, l) => suma + centavos(l.precio) * l.cantidad, 0) / 100

// Ajusta el carrito a los precios y existencias actuales del catálogo y devuelve qué cambió.
export function sincronizarCarrito(productos) {
  const porId = new Map(productos.map(p => [p._id, p]))
  const avisos = []
  const nuevas = []
  for (const actual of leer()) {
    const p = porId.get(actual.id)
    if (!p || p.stock === 0) {
      avisos.push(`${actual.nombre} ya no está disponible y se quitó del carrito.`)
      continue
    }
    const cantidad = Math.min(actual.cantidad, p.stock)
    if (cantidad < actual.cantidad) avisos.push(`Solo quedan ${p.stock} unidades de ${p.nombre}; ajustamos la cantidad.`)
    if (p.precio !== actual.precio) avisos.push(`El precio de ${p.nombre} cambió.`)
    nuevas.push(linea(p, cantidad))
  }
  if (JSON.stringify(nuevas) !== JSON.stringify(leer())) escribir(nuevas)
  return avisos
}

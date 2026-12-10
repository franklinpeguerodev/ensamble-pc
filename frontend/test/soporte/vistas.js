import { readFile } from 'node:fs/promises'
import { fileURLToPath } from 'node:url'
import { transformWithEsbuild } from 'vite'

// Ejecuta los efectos y eventos reales de las vistas con hooks simulados, sin navegador ni nuevas dependencias.
// No comprueba el DOM ni el comportamiento interno de React.
const archivos = ['vistas/historial.jsx', 'vistas/verCarrito.jsx', 'vistas/admin.jsx', 'vistas/adminProductos.jsx',
  'vistas/cuenta.jsx', 'componentes/Icono.jsx', 'autenticacion.js', 'almacenCarrito.js', 'formato.js']
const codigos = new Map(await Promise.all(archivos.map(async archivo => {
  const url = new URL('../../' + archivo, import.meta.url)
  const { code } = await transformWithEsbuild(await readFile(url, 'utf8'), fileURLToPath(url), { format: 'cjs', jsx: 'automatic' })
  return [url.href, code]
})))

export function montar(vista) {
  const estados = []
  const dependencias = []
  const pendientes = []
  const limpiezas = []
  let indice = 0
  const hooks = {
    useState(inicial) {
      const posicion = indice++
      if (!(posicion in estados)) estados[posicion] = typeof inicial === 'function' ? inicial() : inicial
      return [estados[posicion], nuevo => { estados[posicion] = typeof nuevo === 'function' ? nuevo(estados[posicion]) : nuevo }]
    },
    useEffect(efecto, deps) {
      const posicion = indice++
      if (!dependencias[posicion] || deps.some((valor, i) => valor !== dependencias[posicion][i])) {
        dependencias[posicion] = deps
        pendientes.push(efecto)
      }
    },
    useSyncExternalStore: (_suscribir, leer) => leer()
  }
  const jsx = (type, props) => ({ type, props })
  const cache = new Map()
  function cargar(url) {
    if (url.endsWith('.css')) return {}
    if (cache.has(url)) return cache.get(url).exports
    const modulo = { exports: {} }
    cache.set(url, modulo)
    new Function('require', 'module', 'exports', codigos.get(url))(nombre => {
      if (nombre === 'react') return hooks
      if (nombre === 'react/jsx-runtime') return { jsx, jsxs: jsx, Fragment: 'fragment' }
      return cargar(new URL(nombre, url).href)
    }, modulo, modulo.exports)
    return modulo.exports
  }
  const Componente = cargar(new URL('../../vistas/' + vista + '.jsx', import.meta.url).href).default
  return {
    render() {
      indice = 0
      const arbol = Componente()
      while (pendientes.length) {
        const limpiar = pendientes.shift()()
        if (limpiar) limpiezas.push(limpiar)
      }
      return arbol
    },
    desmontar() { limpiezas.forEach(limpiar => limpiar()) }
  }
}

export function buscar(arbol, condicion) {
  if (!arbol || typeof arbol !== 'object') return undefined
  if (condicion(arbol)) return arbol
  for (const hijo of [arbol.props?.children].flat(Infinity)) {
    const encontrado = buscar(hijo, condicion)
    if (encontrado) return encontrado
  }
}

export function texto(arbol) {
  if (arbol == null || typeof arbol === 'boolean') return ''
  if (Array.isArray(arbol)) return arbol.map(texto).join(' ')
  if (typeof arbol === 'object') return texto(arbol.props?.children)
  return String(arbol)
}

// Deja terminar las promesas de fetch/json y las continuaciones de los efectos.
export async function completarEfectos() {
  for (let i = 0; i < 3; i++) await new Promise(resolve => setImmediate(resolve))
}

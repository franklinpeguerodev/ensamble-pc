import { afterEach, beforeEach, test } from 'node:test'
import assert from 'node:assert/strict'
import { montar, buscar, texto, completarEfectos } from './soporte/vistas.js'

const producto = { _id: '000000000000000000000001', nombre: 'Producto', descripcion: 'Prueba', precio: 100, stock: 5,
  categoria: 'Componentes', imagen: '/foto.jpg' }
const pedido = { _id: '000000000000000000000031', items: [], total: 100, estado: 'pendiente', fecha: '2026-12-10T12:00:00Z' }
const carrito = JSON.stringify([{ id: producto._id, nombre: producto.nombre, imagen: producto.imagen, precio: 100, stock: 5, cantidad: 1 }])
let sesion, local, destinos, peticiones, respuestaProtegida, rol, vistas
const originales = Object.fromEntries(['sessionStorage', 'localStorage', 'window', 'fetch', 'FormData'].map(clave => [clave, Object.getOwnPropertyDescriptor(globalThis, clave)]))
const json = (datos, status = 200) => Response.json(datos, { status })

beforeEach(() => {
  sesion = new Map([['token', 'token-de-prueba']])
  local = new Map([['carrito', carrito]])
  destinos = []
  peticiones = []
  vistas = []
  rol = 'admin'
  respuestaProtegida = null
  const almacenamiento = mapa => ({ getItem: clave => mapa.get(clave) ?? null, setItem: (clave, valor) => mapa.set(clave, valor), removeItem: clave => mapa.delete(clave) })
  for (const [clave, valor] of Object.entries({ sessionStorage: almacenamiento(sesion), localStorage: almacenamiento(local),
    window: { location: { replace: ruta => destinos.push(['replace', ruta]), assign: ruta => destinos.push(['assign', ruta]) },
      confirm: () => true, dispatchEvent() {} },
    fetch: async (url, opciones = {}) => {
      peticiones.push([url, opciones])
      if (url === '/productos' && !opciones.method) return json({ productos: [producto] })
      if (respuestaProtegida) return respuestaProtegida(url, opciones)
      if (url === '/auth/sesion') return json({ usuario: { nombre: 'Prueba', rol } })
      if (url.startsWith('/pedidos/mis-pedidos')) return json({ pedidos: [pedido], pagina: 1, paginas: 2, total: 2 })
      if (url === '/admin/pedidos') return json({ pedidos: [pedido] })
      return json({ producto, pedido })
    }
  })) Object.defineProperty(globalThis, clave, { configurable: true, writable: true, value: valor })
})

afterEach(() => {
  vistas.forEach(vista => vista.desmontar())
  for (const [clave, descriptor] of Object.entries(originales)) {
    if (descriptor) Object.defineProperty(globalThis, clave, descriptor)
    else delete globalThis[clave]
  }
})

async function abrir(nombre) {
  const vista = montar(nombre)
  vistas.push(vista)
  vista.render()
  await completarEfectos()
  return vista
}

function comprobarRedireccion(vista) {
  assert.deepEqual(destinos, [['replace', '/cuenta']])
  assert.equal(sesion.has('token'), false)
  assert.doesNotMatch(texto(vista.render()), /correctamente/)
  assert.equal(local.get('carrito'), carrito)
}

for (const nombre of ['historial', 'admin', 'adminProductos']) {
  test(`${nombre}: entrar sin token redirige sin consultar la API`, async () => {
    sesion.delete('token')
    const vista = await abrir(nombre)
    comprobarRedireccion(vista)
    assert.equal(peticiones.length, 0)
  })

  test(`${nombre}: sesión vencida al entrar redirige aunque el 401 no tenga JSON`, async () => {
    respuestaProtegida = async () => new Response(null, { status: 401 })
    const vista = await abrir(nombre)
    comprobarRedireccion(vista)
    assert.equal(peticiones.length, 1)
  })

  for (const fallo of ['403', '500', 'conexion']) {
    test(`${nombre}: ${fallo} muestra error y conserva la sesión`, async () => {
      respuestaProtegida = async () => {
        if (fallo === 'conexion') throw new TypeError('Failed to fetch')
        return new Response(null, { status: Number(fallo) })
      }
      const vista = await abrir(nombre)
      assert.match(texto(vista.render()), fallo === '403' ? /Acceso denegado/ : fallo === '500' ? /error del servidor/ : /No se pudo conectar/)
      assert.equal(sesion.get('token'), 'token-de-prueba')
      assert.deepEqual(destinos, [])
    })
  }
}

for (const nombre of ['admin', 'adminProductos']) {
  test(`${nombre}: una cuenta cliente recibe acceso denegado sin perder la sesión`, async () => {
    rol = 'cliente'
    const vista = await abrir(nombre)
    assert.match(texto(vista.render()), /Acceso denegado/)
    assert.equal(sesion.get('token'), 'token-de-prueba')
    assert.deepEqual(destinos, [])
    assert.deepEqual(peticiones.map(([url]) => url), ['/auth/sesion'])
  })
}

test('admin: un 401 al cargar pedidos después de verificar la sesión también redirige', async () => {
  respuestaProtegida = async url => url === '/auth/sesion'
    ? json({ usuario: { rol: 'admin' } }) : new Response(null, { status: 401 })
  comprobarRedireccion(await abrir('admin'))
})

for (const fallo of ['sin-token', '401']) {
  test(`historial: cargar pedidos anteriores con ${fallo} detiene la operación y redirige`, async () => {
    const vista = await abrir('historial')
    if (fallo === 'sin-token') sesion.delete('token')
    respuestaProtegida = async () => new Response(null, { status: 401 })
    await buscar(vista.render(), nodo => nodo.type === 'button').props.onClick()
    comprobarRedireccion(vista)
    assert.equal(peticiones.length, fallo === 'sin-token' ? 1 : 2)
    assert.match(texto(vista.render()), /Mostrando\s+1\s+de\s+2/)
  })

  test(`checkout: finalizar con ${fallo} conserva el carrito y redirige`, async () => {
    const vista = await abrir('verCarrito')
    if (fallo === 'sin-token') sesion.delete('token')
    respuestaProtegida = async () => new Response(null, { status: 401 })
    await buscar(vista.render(), nodo => nodo.type === 'button' && texto(nodo) === 'Finalizar compra').props.onClick()
    comprobarRedireccion(vista)
    assert.equal(peticiones.filter(([url]) => url === '/pedidos').length, fallo === 'sin-token' ? 0 : 1)
  })

  for (const accion of ['estado', 'crear', 'editar', 'eliminar']) {
    test(`admin: ${accion} con ${fallo} redirige sin mostrar éxito`, async () => {
      const vista = await abrir(accion === 'estado' ? 'admin' : 'adminProductos')
      if (accion === 'editar') buscar(vista.render(), nodo => nodo.type === 'button' && texto(nodo) === 'Editar').props.onClick()
      const anteriores = peticiones.length
      if (fallo === 'sin-token') sesion.delete('token')
      respuestaProtegida = async () => new Response(null, { status: 401 })
      if (accion === 'estado') await buscar(vista.render(), nodo => nodo.type === 'select').props.onChange({ target: { value: 'enviado' } })
      else if (accion === 'eliminar') await buscar(vista.render(), nodo => nodo.type === 'button' && texto(nodo) === 'Eliminar').props.onClick()
      else await buscar(vista.render(), nodo => nodo.type === 'form').props.onSubmit({ preventDefault() {} })
      comprobarRedireccion(vista)
      assert.equal(peticiones.length, anteriores + (fallo === 'sin-token' ? 0 : 1))
      if (accion === 'estado') assert.equal(buscar(vista.render(), nodo => nodo.type === 'select').props.value, 'pendiente')
      if (accion === 'eliminar') assert.match(texto(vista.render()), /Productos registrados \( 1 \)/)
    })
  }
}

test('checkout: solo una compra correcta vacía el carrito y abre el historial', async () => {
  const vista = await abrir('verCarrito')
  await buscar(vista.render(), nodo => nodo.type === 'button' && texto(nodo) === 'Finalizar compra').props.onClick()
  assert.equal(local.get('carrito'), '[]')
  assert.deepEqual(destinos, [['assign', '/mis-pedidos']])
})

for (const fallo of ['403', '500', 'conexion']) {
  for (const accion of ['mas-pedidos', 'checkout', 'estado', 'crear', 'editar', 'eliminar']) {
    test(`${accion}: ${fallo} durante el uso muestra error sin perder datos ni sesión`, async () => {
      const nombre = accion === 'mas-pedidos' ? 'historial' : accion === 'checkout' ? 'verCarrito' : accion === 'estado' ? 'admin' : 'adminProductos'
      const vista = await abrir(nombre)
      if (accion === 'editar') buscar(vista.render(), nodo => nodo.type === 'button' && texto(nodo) === 'Editar').props.onClick()
      respuestaProtegida = async () => {
        if (fallo === 'conexion') throw new TypeError('Failed to fetch')
        return new Response(null, { status: Number(fallo) })
      }
      if (accion === 'mas-pedidos') await buscar(vista.render(), nodo => nodo.type === 'button').props.onClick()
      else if (accion === 'checkout') await buscar(vista.render(), nodo => nodo.type === 'button' && texto(nodo) === 'Finalizar compra').props.onClick()
      else if (accion === 'estado') await buscar(vista.render(), nodo => nodo.type === 'select').props.onChange({ target: { value: 'enviado' } })
      else if (accion === 'eliminar') await buscar(vista.render(), nodo => nodo.type === 'button' && texto(nodo) === 'Eliminar').props.onClick()
      else await buscar(vista.render(), nodo => nodo.type === 'form').props.onSubmit({ preventDefault() {} })
      const arbol = vista.render()
      assert.match(texto(arbol), fallo === '403' ? /Acceso denegado/ : fallo === '500' ? /error del servidor/ : /No se pudo conectar/)
      assert.doesNotMatch(texto(arbol), /correctamente/)
      assert.equal(sesion.get('token'), 'token-de-prueba')
      assert.equal(local.get('carrito'), carrito)
      assert.deepEqual(destinos, [])
      if (accion === 'estado') assert.equal(buscar(arbol, nodo => nodo.type === 'select').props.value, 'pendiente')
      if (accion === 'editar') assert.equal(buscar(arbol, nodo => nodo.type === 'input' && nodo.props.name === 'nombre').props.value, producto.nombre)
    })
  }
}

test('un 401 del catálogo público no elimina la sesión ni redirige', async () => {
  globalThis.fetch = async () => new Response(null, { status: 401 })
  const vista = await abrir('verCarrito')
  assert.match(texto(vista.render()), /No se pudieron verificar precios/)
  assert.equal(sesion.get('token'), 'token-de-prueba')
  assert.equal(local.get('carrito'), carrito)
  assert.deepEqual(destinos, [])
})

test('login: credenciales incorrectas muestran el mensaje sin redirigir', async () => {
  sesion.delete('token')
  const vista = await abrir('cuenta')
  respuestaProtegida = async () => json({ mensaje: 'Correo o contraseña incorrectos.' }, 401)
  // El navegador construye FormData desde el formulario; aquí se simulan solo sus campos.
  globalThis.FormData = class { *[Symbol.iterator]() { yield ['email', 'cliente@tienda.test']; yield ['password', 'incorrecta'] } }
  await buscar(vista.render(), nodo => nodo.type === 'form').props.onSubmit({ preventDefault() {}, currentTarget: {} })
  assert.match(texto(vista.render()), /Correo o contraseña incorrectos/)
  assert.deepEqual(destinos, [])
  assert.equal(peticiones[0][0], '/auth/login')
})

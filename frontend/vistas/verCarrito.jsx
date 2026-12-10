import { useEffect, useState } from 'react'
import { useCarrito, cambiarCantidad, quitarDelCarrito, vaciarCarrito, sincronizarCarrito, totalCarrito, LIMITE } from '../almacenCarrito.js'
import { precio } from '../formato.js'

// Consulta el catálogo y ajusta el carrito a los precios y existencias actuales.
async function verificar(signal) {
  const respuesta = await fetch('/productos', { signal })
  const datos = await respuesta.json()
  if (!respuesta.ok) throw new Error()
  return sincronizarCarrito(datos.productos)
}

export default function Carrito() {
  const items = useCarrito()
  const [avisos, setAvisos] = useState([])
  const [mensaje, setMensaje] = useState('')
  const [sinSesion, setSinSesion] = useState(false)
  const [ocupado, setOcupado] = useState(false)

  useEffect(() => {
    const controller = new AbortController()
    verificar(controller.signal).then(setAvisos).catch(() => {
      if (!controller.signal.aborted) setAvisos(['No se pudieron verificar precios ni existencias. El servidor los confirmará al finalizar.'])
    })
    return () => controller.abort()
  }, [])

  async function finalizar() {
    const token = sessionStorage.getItem('token')
    setMensaje('')
    setSinSesion(false)
    if (!token) {
      setMensaje('Inicia sesión con tu cuenta de cliente para finalizar la compra.')
      setSinSesion(true)
      return
    }
    setOcupado(true)
    try {
      // Solo viajan ids y cantidades; el total lo calcula el servidor.
      const respuesta = await fetch('/pedidos', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: 'Bearer ' + token },
        body: JSON.stringify({ items: items.map(l => ({ producto: l.id, cantidad: l.cantidad })) })
      })
      const resultado = await respuesta.json()
      if (respuesta.status === 401) {
        sessionStorage.removeItem('token')
        setMensaje('Tu sesión venció. Inicia sesión de nuevo.')
        setSinSesion(true)
        return
      }
      if (!respuesta.ok) {
        setMensaje(resultado.mensaje || 'No se pudo crear el pedido.')
        // Tras un rechazo por existencias o productos eliminados, muestra al cliente los valores vigentes.
        if (respuesta.status === 400) setAvisos(await verificar().catch(() => []))
        return
      }
      vaciarCarrito()
      window.location.assign('/mis-pedidos')
    } catch {
      setMensaje('No se pudo conectar con la tienda. Inténtalo de nuevo.')
    } finally {
      setOcupado(false)
    }
  }

  return (
    <main className="contenedor" aria-busy={ocupado}>
      <h1>Carrito</h1>
      {avisos.length > 0 && <ul className="avisos-carrito" role="status">{avisos.map(a => <li key={a}>{a}</li>)}</ul>}
      {!items.length ? (
        <div className="estado"><h2>Tu carrito está vacío</h2><p>Agrega productos desde el catálogo.</p>
          <a href="/catalogo">Ir al catálogo</a></div>
      ) : (
        <>
          <ul className="carrito-lineas">
            {items.map(l => (
              <li className="linea-carrito" key={l.id}>
                <a className="linea-foto" href={'/catalogo/' + l.id} aria-label={`Ver detalle de ${l.nombre}`}><img src={l.imagen} alt="" /></a>
                <div className="linea-info">
                  <h2><a href={'/catalogo/' + l.id}>{l.nombre}</a></h2>
                  <p className="categoria">{precio(l.precio)} c/u · {l.stock} disponibles</p>
                  <div className="cantidad" role="group" aria-label={`Cantidad de ${l.nombre}`}>
                    <button className="boton" type="button" aria-label="Quitar una unidad" disabled={ocupado || l.cantidad <= 1}
                      onClick={() => cambiarCantidad(l.id, l.cantidad - 1)}>−</button>
                    <output aria-live="polite">{l.cantidad}</output>
                    <button className="boton" type="button" aria-label="Añadir una unidad" disabled={ocupado || l.cantidad >= Math.min(l.stock, LIMITE)}
                      onClick={() => cambiarCantidad(l.id, l.cantidad + 1)}>+</button>
                  </div>
                </div>
                <div className="linea-derecha">
                  <p className="linea-subtotal">{precio(l.precio * l.cantidad)}</p>
                  <button className="boton" type="button" disabled={ocupado} onClick={() => quitarDelCarrito(l.id)}>Quitar</button>
                </div>
              </li>
            ))}
          </ul>
          <div className="resumen-carrito">
            <div>
              <p className="total-carrito">Total estimado: {precio(totalCarrito(items))}</p>
              <p className="aviso-carrito">El total final lo calcula la tienda al confirmar el pedido.</p>
            </div>
            <div className="acciones-carrito">
              <button className="boton" type="button" disabled={ocupado} onClick={vaciarCarrito}>Vaciar carrito</button>
              <button className="boton boton-principal" type="button" disabled={ocupado} onClick={finalizar}>
                {ocupado ? 'Creando pedido…' : 'Finalizar compra'}
              </button>
            </div>
          </div>
          {mensaje && <p className="mensaje-carrito" role="alert">{mensaje} {sinSesion && <a href="/cuenta">Ir a mi cuenta</a>}</p>}
        </>
      )}
    </main>
  )
}

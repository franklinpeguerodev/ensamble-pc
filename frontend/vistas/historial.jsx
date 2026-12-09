import { useEffect, useState } from 'react'
import { precio, fecha } from '../formato.js'

const ESTADOS = { pendiente: 'Pendiente', enviado: 'Enviado', entregado: 'Entregado', cancelado: 'Cancelado' }

export default function Pedidos() {
  const hayToken = Boolean(sessionStorage.getItem('token'))
  const [estado, setEstado] = useState({ cargando: hayToken, pedidos: [], error: '', sinSesion: !hayToken })

  useEffect(() => {
    const token = sessionStorage.getItem('token')
    if (!token) return
    const controller = new AbortController()
    async function cargar() {
      try {
        // El servidor devuelve solo los pedidos de la cuenta que presenta el token.
        const respuesta = await fetch('/pedidos', { headers: { Authorization: 'Bearer ' + token }, signal: controller.signal })
        const datos = await respuesta.json()
        if (respuesta.status === 401) {
          sessionStorage.removeItem('token')
          setEstado({ cargando: false, pedidos: [], error: 'Tu sesión venció. Inicia sesión de nuevo.', sinSesion: true })
        } else if (!respuesta.ok) {
          setEstado({ cargando: false, pedidos: [], error: datos.mensaje || 'No se pudo cargar tu historial.', sinSesion: false })
        } else {
          setEstado({ cargando: false, pedidos: datos.pedidos, error: '', sinSesion: false })
        }
      } catch {
        if (!controller.signal.aborted) setEstado({ cargando: false, pedidos: [], error: 'No se pudo conectar con la tienda. Inténtalo de nuevo.', sinSesion: false })
      }
    }
    cargar()
    return () => controller.abort()
  }, [])

  const { cargando, pedidos, error, sinSesion } = estado
  return (
    <main className="contenedor">
      <h1>Mis pedidos</h1>
      {sinSesion ? (
        <div className="estado"><p>{error || 'Inicia sesión para ver tu historial de pedidos.'}</p><a href="/cuenta">Ir a mi cuenta</a></div>
      ) : cargando ? <p className="estado" role="status">Cargando pedidos…</p>
        : error ? <p className="estado" role="alert">{error}</p>
        : !pedidos.length ? <div className="estado"><h2>Aún no tienes pedidos</h2><a href="/catalogo">Ir al catálogo</a></div>
        : pedidos.map(p => (
          <article className="pedido" key={p._id} aria-label={`Pedido ${p._id.slice(-6).toUpperCase()}`}>
            <header className="pedido-cabecera">
              <h2>Pedido {p._id.slice(-6).toUpperCase()}</h2>
              <span className={'pedido-estado ' + p.estado}>{ESTADOS[p.estado] || p.estado}</span>
              <time dateTime={p.fecha}>{fecha(p.fecha)}</time>
            </header>
            <ul className="pedido-items">
              {p.items.map(i => (
                <li key={i.producto}>
                  <img src={i.imagen} alt="" width="48" height="48" />
                  <span className="pedido-nombre">{i.nombre}<small>{i.cantidad} × {precio(i.precio)}</small></span>
                  <span>{precio(i.subtotal)}</span>
                </li>
              ))}
            </ul>
            <p className="pedido-total">Total: {precio(p.total)}</p>
          </article>
        ))}
    </main>
  )
}

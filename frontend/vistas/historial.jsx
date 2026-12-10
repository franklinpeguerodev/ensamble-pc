import { useEffect, useState } from 'react'
import { precio, fecha } from '../formato.js'
import { peticionProtegida } from '../autenticacion.js'

const ESTADOS = { pendiente: 'Pendiente', enviado: 'Enviado', entregado: 'Entregado' }
const VACIO = { pedidos: [], pagina: 0, paginas: 1, total: 0 }

// Pide una página del historial propio; el servidor filtra por la cuenta del token.
async function consultar(pagina, signal) {
  const respuesta = await peticionProtegida('/pedidos/mis-pedidos?pagina=' + pagina, { signal })
  if (!respuesta) return null
  return { codigo: respuesta.status, datos: await respuesta.json() }
}

export default function Historial() {
  const [estado, setEstado] = useState({ ...VACIO, cargando: true, error: '' })
  const [cargandoMas, setCargandoMas] = useState(false)
  const [errorMas, setErrorMas] = useState('')

  useEffect(() => {
    const controller = new AbortController()
    consultar(1, controller.signal).then(resultado => {
      if (!resultado) return
      const { codigo, datos } = resultado
      if (codigo !== 200) {
        setEstado({ ...VACIO, cargando: false, error: datos.mensaje || 'No se pudo cargar tu historial.' })
      } else {
        const { pedidos, pagina, paginas, total } = datos
        setEstado({ pedidos, pagina, paginas, total, cargando: false, error: '' })
      }
    }).catch(error => {
      if (!controller.signal.aborted) setEstado({ ...VACIO, cargando: false, error: error.message || 'No se pudo cargar tu historial.' })
    })
    return () => controller.abort()
  }, [])

  async function cargarMas() {
    setCargandoMas(true)
    setErrorMas('')
    try {
      const resultado = await consultar(estado.pagina + 1, undefined)
      if (!resultado) return
      const { codigo, datos } = resultado
      if (codigo !== 200) throw new Error(datos.mensaje)
      // Si se creó un pedido nuevo mientras tanto, las páginas se desplazan: se descartan los repetidos.
      setEstado(actual => {
        const vistos = new Set(actual.pedidos.map(p => p._id))
        return { ...actual, pedidos: [...actual.pedidos, ...datos.pedidos.filter(p => !vistos.has(p._id))],
          pagina: datos.pagina, paginas: datos.paginas, total: datos.total }
      })
    } catch (error) {
      setErrorMas(error.message || 'No se pudieron cargar más pedidos. Inténtalo de nuevo.')
    } finally {
      setCargandoMas(false)
    }
  }

  const { cargando, pedidos, pagina, paginas, total, error } = estado
  return (
    <main className="contenedor">
      <h1>Mis pedidos</h1>
      {cargando ? <p className="estado" role="status">Cargando pedidos…</p>
        : error ? <p className="estado" role="alert">{error}</p>
        : !pedidos.length ? <div className="estado"><h2>Aún no tienes pedidos</h2><a href="/catalogo">Ir al catálogo</a></div>
        : <>
          <p className="pedidos-resumen" role="status">Mostrando {pedidos.length} de {total} {total === 1 ? 'pedido' : 'pedidos'}</p>
          {pedidos.map(p => (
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
          {pagina < paginas && <button className="boton pedidos-mas" type="button" disabled={cargandoMas} onClick={cargarMas}>
            {cargandoMas ? 'Cargando…' : 'Ver pedidos anteriores'}</button>}
          {errorMas && <p className="mensaje-carrito" role="alert">{errorMas}</p>}
        </>}
    </main>
  )
}

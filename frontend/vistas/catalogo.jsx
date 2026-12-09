import { useEffect, useState } from 'react'
import { useCarrito, agregarAlCarrito, LIMITE } from '../almacenCarrito.js'

// Reutiliza el formato dominicano para que catálogo y detalle presenten los precios igual.
const formato = new Intl.NumberFormat('es-DO', { minimumFractionDigits: 2, maximumFractionDigits: 2 })
const precio = valor => 'RD$ ' + formato.format(valor)

// Comparte la carga, los errores y los reintentos entre el listado y el detalle.
function useConsulta(url) {
  const [estado, setEstado] = useState({ url: '', datos: null, error: '', cargando: true })
  // Cambiar el intento permite repetir una consulta aunque su URL siga siendo la misma.
  const [intento, setIntento] = useState(0)
  useEffect(() => {
    const controller = new AbortController()
    setEstado({ url, datos: null, error: '', cargando: true })
    async function consultar() {
      try {
        // La lectura de productos es pública: estas peticiones no necesitan un token.
        const respuesta = await fetch(url, { signal: controller.signal })
        const datos = await respuesta.json()
        if (!respuesta.ok) throw new Error(datos.mensaje || 'No se pudo consultar el catálogo.')
        setEstado({ url, datos, error: '', cargando: false })
      } catch (error) {
        if (!controller.signal.aborted) setEstado({ url, datos: null,
          error: error instanceof TypeError || error instanceof SyntaxError ? 'No se pudo conectar con la tienda. Inténtalo de nuevo.' : error.message, cargando: false })
      }
    }
    consultar()
    // Descarta la petición anterior al cambiar de filtro o abandonar la vista.
    return () => controller.abort()
  }, [url, intento])
  // No mostrar resultados de la consulta anterior mientras cambia la URL.
  return { ...(estado.url === url ? estado : { datos: null, error: '', cargando: true }), reintentar: () => setIntento(i => i + 1) }
}

function Foto({ producto, grande = false }) {
  // Sustituye las fotos que fallen y prioriza la imagen principal del detalle sobre las del listado.
  const [fallo, setFallo] = useState(false)
  return fallo ? <div className="foto-faltante" role="img" aria-label={`Foto no disponible de ${producto.nombre}`}>Foto no disponible</div> : (
    <img src={producto.imagen} alt={producto.nombre} loading={grande ? 'eager' : 'lazy'} onError={() => setFallo(true)} />
  )
}

function Agregar({ producto }) {
  // El carrito vive en localStorage; el servidor vuelve a validar precios y existencias al crear el pedido.
  const enCarrito = useCarrito().find(linea => linea.id === producto._id)?.cantidad || 0
  const agotado = producto.stock === 0
  const completo = enCarrito >= Math.min(producto.stock, LIMITE)
  return <>
    <button className="boton agregar" type="button" disabled={agotado || completo} onClick={() => agregarAlCarrito(producto)}>
      {agotado ? 'Agotado' : completo ? 'Máximo en el carrito' : 'Agregar al carrito'}
    </button>
    {enCarrito > 0 && <span className="en-carrito" role="status">{enCarrito} en el carrito · <a href="/carrito">Ver carrito</a></span>}
  </>
}

function ErrorConsulta({ mensaje, reintentar }) {
  return <div className="estado" role="alert"><h2>No pudimos cargar los productos</h2><p>{mensaje}</p>
    <button className="boton" onClick={reintentar}>Reintentar</button></div>
}

export function Catalogo() {
  // Recupera los filtros de la URL para conservar la búsqueda al recargar o compartir el enlace.
  const parametros = new URLSearchParams(window.location.search)
  const [buscar, setBuscar] = useState(() => parametros.get('buscar') || '')
  const [categoria, setCategoria] = useState(() => parametros.get('categoria') || '')
  // Separa lo escrito de lo aplicado para consultar solo cuando se pulsa Buscar.
  const [filtros, setFiltros] = useState(() => ({ buscar, categoria }))
  const [categorias, setCategorias] = useState([])
  const query = new URLSearchParams(Object.entries(filtros).filter(([, valor]) => valor))
  const { datos, error, cargando, reintentar } = useConsulta('/productos' + (query.size ? '?' + query : ''))
  useEffect(() => {
    // Conserva las opciones disponibles mientras se carga la siguiente búsqueda.
    if (datos) setCategorias(datos.categorias)
  }, [datos])

  function filtrar(evento) {
    evento.preventDefault()
    const nuevos = { buscar: buscar.trim(), categoria }
    setFiltros(nuevos)
    const query = new URLSearchParams(Object.entries(nuevos).filter(([, valor]) => valor))
    // Actualiza el enlace sin recargar la página ni añadir un paso por cada búsqueda al historial.
    window.history.replaceState(null, '', '/catalogo' + (query.size ? '?' + query : ''))
  }

  function limpiar() {
    setBuscar('')
    setCategoria('')
    setFiltros({ buscar: '', categoria: '' })
    window.history.replaceState(null, '', '/catalogo')
  }

  return (
    <main className="contenedor catalogo">
      <section aria-labelledby="titulo-productos">
        <h1 id="titulo-productos">Catálogo</h1>
        <form className="filtros" onSubmit={filtrar} role="search" aria-label="Buscar productos">
          <label>Buscar por nombre<input type="search" name="buscar" placeholder="Ej. memoria, SSD, teclado…"
            maxLength={120} value={buscar} onChange={e => setBuscar(e.target.value)} /></label>
          <label>Categoría<select name="categoria" value={categoria} onChange={e => setCategoria(e.target.value)}>
            <option value="">Todas las categorías</option>
            {[...new Set([...categorias, ...(categoria ? [categoria] : [])])].map(c => <option key={c}>{c}</option>)}
          </select></label>
          <button className="boton" type="submit">Buscar</button>
          {(filtros.buscar || filtros.categoria) && <button className="boton secundario" type="button" onClick={limpiar}>Limpiar</button>}
        </form>
        {!cargando && !error && <p role="status">{datos.productos.length} {datos.productos.length === 1 ? 'producto' : 'productos'}</p>}
        {cargando ? <p className="estado" role="status">Cargando productos…</p> : error ? <ErrorConsulta mensaje={error} reintentar={reintentar} /> :
          !datos.productos.length ? <div className="estado"><h3>No encontramos productos</h3><p>Prueba otro nombre o cambia la categoría.</p>
            <button className="boton secundario" onClick={limpiar}>Ver todos los productos</button></div> : (
            <div className="productos">
              {datos.productos.map(producto => (
                <article className="producto" key={producto._id}>
                  <a className="foto-producto" href={'/catalogo/' + producto._id} aria-label={`Ver detalle de ${producto.nombre}`}><Foto producto={producto} /></a>
                  <div>
                    <span className="categoria">{producto.categoria}</span>
                    <h3><a href={'/catalogo/' + producto._id}>{producto.nombre}</a></h3>
                    <p className="precio">{precio(producto.precio)}</p>
                    <p className={'stock' + (producto.stock === 0 ? ' agotado' : '')}>{producto.stock > 0 ? `${producto.stock} disponibles` : 'Sin existencias'}</p>
                    <Agregar producto={producto} />
                  </div>
                </article>
              ))}
            </div>
          )}
      </section>
    </main>
  )
}

export function Detalle({ id }) {
  // Consulta el producto por su identificador para permitir abrir el detalle desde un enlace directo.
  const { datos, cargando, error, reintentar } = useConsulta('/productos/' + encodeURIComponent(id))
  const producto = datos?.producto
  return <main className="contenedor">
    <a className="volver" href="/catalogo">← Volver al catálogo</a>
    {cargando ? <p className="estado" role="status">Cargando producto…</p> : error ? <ErrorConsulta mensaje={error} reintentar={reintentar} /> : (
      <article className="detalle">
        <div className="detalle-foto"><Foto key={producto.imagen} producto={producto} grande /></div>
        <div className="detalle-contenido">
          <span className="categoria">{producto.categoria}</span>
          <h1>{producto.nombre}</h1>
          <p className="precio">{precio(producto.precio)}</p>
          <p className={'stock' + (producto.stock === 0 ? ' agotado' : '')}>{producto.stock > 0 ? `En stock · ${producto.stock} unidades disponibles` : 'Agotado · Sin existencias'}</p>
          <h2>Acerca de este producto</h2>
          <p className="descripcion">{producto.descripcion}</p>
          <Agregar producto={producto} />
          {producto.stock === 0 && <p className="aviso-carrito">Este producto no está disponible para compra.</p>}
        </div>
      </article>
    )}
  </main>
}

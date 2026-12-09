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
  return fallo || !producto.imagen ? <div className="foto-faltante" role="img" aria-label={`Foto no disponible de ${producto.nombre}`}>Foto no disponible</div> : (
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

function ErrorConsulta({ mensaje, reintentar, titulo = 'No pudimos cargar los productos' }) {
  return <div className="estado" role="alert"><h2>{titulo}</h2><p>{mensaje}</p>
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
    <main className="catalogo">
      <section className="contenedor" aria-labelledby="titulo-productos">
        <header className="catalogo-encabezado">
          <div>
            <h1 id="titulo-productos">Catálogo</h1>
            <p>Encuentra componentes y accesorios para tu próximo equipo.</p>
          </div>
          <form className="filtros" onSubmit={filtrar} role="search" aria-label="Buscar productos">
            <div className="campo-busqueda">
              <span className="icono-busqueda" aria-hidden="true" />
              <input type="search" name="buscar" aria-label="Buscar por nombre" placeholder="Ej. memoria, SSD, teclado"
                maxLength={120} value={buscar} onChange={e => setBuscar(e.target.value)} />
            </div>
            <select name="categoria" aria-label="Categoría" value={categoria} onChange={e => setCategoria(e.target.value)}>
              <option value="">Todas las categorías</option>
              {[...new Set([...categorias, ...(categoria ? [categoria] : [])])].map(c => <option key={c}>{c}</option>)}
            </select>
            <button className="boton buscar-productos" type="submit">Buscar</button>
            {(filtros.buscar || filtros.categoria) && <button className="boton secundario" type="button" onClick={limpiar}>Limpiar</button>}
          </form>
        </header>
        <div className="catalogo-resumen">
          <p className="conteo-productos" role="status">
            {!cargando && !error && `${datos.productos.length} ${datos.productos.length === 1 ? 'producto' : 'productos'}`}
          </p>
        </div>
        {cargando ? <p className="estado" role="status">Cargando productos.</p> : error ? <ErrorConsulta mensaje={error} reintentar={reintentar} /> :
          !datos.productos.length ? <div className="estado"><h2>No encontramos productos</h2><p>Prueba otro nombre o cambia la categoría.</p>
            <button className="boton secundario" onClick={limpiar}>Ver todos los productos</button></div> : (
            <div className="productos">
              {datos.productos.map(producto => (
                <article className="producto" key={producto._id}>
                  <div className="producto-imagen">
                    <a className="foto-producto" href={'/catalogo/' + producto._id} aria-label={`Ver detalle de ${producto.nombre}`}>
                      <Foto key={producto.imagen} producto={producto} />
                    </a>
                    <span className="categoria">{producto.categoria}</span>
                  </div>
                  <div className="producto-contenido">
                    <h2><a href={'/catalogo/' + producto._id}>{producto.nombre}</a></h2>
                    <p className={'stock' + (producto.stock === 0 ? ' agotado' : '')}>
                      {producto.stock > 0 ? `${producto.stock} ${producto.stock === 1 ? 'disponible' : 'disponibles'}` : 'Sin existencias'}
                    </p>
                    <div className="producto-compra">
                      <p className="precio"><span>Precio</span>{precio(producto.precio)}</p>
                      <Agregar producto={producto} />
                    </div>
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
  return (
    <div className="pagina-detalle">
      <main className="detalle-pagina">
        <a className="volver" href="/catalogo"><span aria-hidden="true">←</span>Volver al catálogo</a>
        {cargando ? <p className="estado" role="status">Cargando producto…</p> : error || !producto ? (
          <ErrorConsulta titulo="No pudimos cargar el producto" mensaje={error || 'No encontramos este producto.'} reintentar={reintentar} />
        ) : (
          <article className="detalle" aria-labelledby="titulo-detalle">
            <div className="detalle-foto"><Foto key={producto.imagen} producto={producto} grande /></div>
            <div className="detalle-contenido">
              <span className="categoria">{producto.categoria}</span>
              <h1 id="titulo-detalle">{producto.nombre}</h1>
              <div className="detalle-precio">
                <p className="precio"><span>Precio</span>{precio(producto.precio)}</p>
                <p className={'stock' + (producto.stock === 0 ? ' agotado' : '')}>
                  {producto.stock > 0 ? `En stock · ${producto.stock} ${producto.stock === 1 ? 'unidad disponible' : 'unidades disponibles'}` : 'Agotado · Sin existencias'}
                </p>
              </div>
              <section className="detalle-descripcion" aria-labelledby="titulo-descripcion">
                <h2 id="titulo-descripcion">Acerca de este producto</h2>
                <p className="descripcion">{producto.descripcion}</p>
              </section>
              <div className="detalle-acciones">
                <Agregar producto={producto} />
                <p className="aviso-carrito">{producto.stock === 0 ? 'Este producto no está disponible para compra.' : 'Puedes revisar las cantidades y finalizar la compra desde el carrito.'}</p>
              </div>
            </div>
          </article>
        )}
      </main>
      <footer className="detalle-pie">
        Ensamble PC © {new Date().getFullYear()} · Tienda en línea de componentes y accesorios · República Dominicana · Precios en RD$
      </footer>
    </div>
  )
}

import { createRoot } from 'react-dom/client'
import Cuenta from './vistas/cuenta.jsx'
import Carrito from './vistas/verCarrito.jsx'
import Pedidos from './vistas/historial.jsx'
import { Catalogo, Detalle } from './vistas/catalogo.jsx'
import Icono from './componentes/Icono.jsx'
import { useCarrito } from './almacenCarrito.js'
import './app.css'
import './estilosCarrito.css'
import Admin from './vistas/admin.jsx'

// Resuelve la entrada antes del primer renderizado para abrir directamente la vista correcta.
if (window.location.pathname === '/') {
  // Abre el catálogo público sin recargar ni añadir una entrada al historial; conserva los filtros y el ancla.
  window.history.replaceState(null, '', '/catalogo' + window.location.search + window.location.hash)
}

function App() {
  const unidades = useCarrito().reduce((suma, linea) => suma + linea.cantidad, 0)
  // Acepta rutas con barra final, como /cuenta/, sin tratarlas como páginas diferentes.
  const ruta = window.location.pathname.replace(/\/$/, '') || '/'
  const detalle = /^\/catalogo\/([^/]+)$/.exec(ruta)
  const cuenta = ruta === '/cuenta'
  const catalogo = ruta === '/catalogo'
  const carrito = ruta === '/carrito'
  // El historial usa /mis-pedidos para no chocar con la ruta /pedidos de la API.
  const pedidos = ruta === '/mis-pedidos'
  const admin = ruta === '/panel-admin'

  document.title = `${admin ? 'Administración' : cuenta ? 'Mi cuenta' : carrito ? 'Carrito' : pedidos ? 'Mis pedidos' : detalle ? 'Detalle del producto' : 'Catálogo'} · Ensamble PC`

  return (
    <>
      <a className="saltar" href="#contenido">Saltar al contenido</a>
      <header className="cabecera">
        <nav className="navegacion" aria-label="Navegación principal">
          <a className="marca" href="/catalogo" aria-label="Ensamble PC, ir al catálogo">
            <img src="/isotipo.svg" width="34" height="42" alt="" />
            <span><strong>ENSAMBLE <span>PC</span></strong><small>COMPONENTES Y ACCESORIOS</small></span>
          </a>
          <a className="enlace-catalogo" href="/catalogo" aria-current={catalogo || detalle ? 'page' : undefined}>Catálogo</a>
          <a className="enlace-catalogo" href="/mis-pedidos" aria-current={pedidos ? 'page' : undefined}>Mis pedidos</a>
          <a className="enlace-catalogo" href="/carrito" aria-current={carrito ? 'page' : undefined}>
            Carrito{unidades > 0 && <span className="contador-carrito" aria-label={`${unidades} unidades`}>{unidades}</span>}
          </a>
          <a className="enlace-cuenta" href="/cuenta" aria-current={cuenta ? 'page' : undefined}><Icono nombre="usuario" />Mi cuenta</a>
        </nav>
      </header>
      {/* Solo las pantallas de cuenta usan el contenedor centrado; el resto conserva su distribución. */}
      <div id="contenido" className={cuenta ? 'contenido-cuenta' : undefined}>
        {admin ? <Admin /> : cuenta ? <Cuenta /> : carrito ? <Carrito /> : pedidos ? <Pedidos /> : detalle ? <Detalle id={detalle[1]} /> : catalogo ? <Catalogo /> : (
          <main className="contenedor"><h1>Página no encontrada</h1><a href="/catalogo">Volver al catálogo</a></main>
        )}
      </div>
    </>
  )
}

createRoot(document.getElementById('root')).render(<App />)
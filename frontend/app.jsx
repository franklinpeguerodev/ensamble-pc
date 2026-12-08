import { createRoot } from 'react-dom/client'
import Cuenta from './vistas/cuenta.jsx'
import { Catalogo, Detalle } from './vistas/catalogo.jsx'
import Icono from './componentes/Icono.jsx'
import './app.css'

// Resuelve la entrada antes del primer renderizado para abrir directamente la vista correcta.
if (window.location.pathname === '/') {
  // Abre el catálogo público sin recargar ni añadir una entrada al historial; conserva los filtros y el ancla.
  window.history.replaceState(null, '', '/catalogo' + window.location.search + window.location.hash)
}

function App() {
  // Acepta rutas con barra final, como /cuenta/, sin tratarlas como páginas diferentes.
  const ruta = window.location.pathname.replace(/\/$/, '') || '/'
  const detalle = /^\/catalogo\/([^/]+)$/.exec(ruta)
  const cuenta = ruta === '/cuenta'
  const catalogo = ruta === '/catalogo'
  document.title = `${cuenta ? 'Mi cuenta' : detalle ? 'Detalle del producto' : 'Catálogo'} · Ensamble PC`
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
          <a className="enlace-cuenta" href="/cuenta" aria-current={cuenta ? 'page' : undefined}><Icono nombre="usuario" />Mi cuenta</a>
        </nav>
      </header>
      {/* Solo las pantallas de cuenta usan el contenedor centrado; el catálogo conserva su distribución. */}
      <div id="contenido" className={cuenta ? 'contenido-cuenta' : undefined}>
        {cuenta ? <Cuenta /> : detalle ? <Detalle id={detalle[1]} /> : catalogo ? <Catalogo /> : (
          <main className="contenedor"><h1>Página no encontrada</h1><a href="/catalogo">Volver al catálogo</a></main>
        )}
      </div>
    </>
  )
}

createRoot(document.getElementById('root')).render(<App />)

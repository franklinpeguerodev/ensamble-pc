import { createRoot } from 'react-dom/client'
import Cuenta from './vistas/cuenta.jsx'
import { Catalogo, Detalle } from './vistas/catalogo.jsx'
import './app.css'

// Resuelve la entrada antes del primer renderizado para abrir directamente la vista correcta.
if (window.location.pathname === '/') {
  // Abre el catálogo público sin recargar ni añadir una entrada al historial; conserva los filtros y el ancla.
  window.history.replaceState(null, '', '/catalogo' + window.location.search + window.location.hash)
}

function App() {
  const ruta = window.location.pathname.replace(/\/$/, '') || '/'
  const detalle = /^\/catalogo\/([^/]+)$/.exec(ruta)
  const cuenta = ruta === '/cuenta'
  const catalogo = ruta === '/catalogo'
  document.title = `${cuenta ? 'Mi cuenta' : detalle ? 'Detalle del producto' : 'Catálogo'} · Ensamble PC`
  return (
    <>
      <a className="saltar" href="#contenido">Saltar al contenido</a>
      <nav className="navegacion" aria-label="Navegación principal">
        <a href="/catalogo" aria-current={catalogo || detalle ? 'page' : undefined}>Catálogo</a>
        <a href="/cuenta" aria-current={cuenta ? 'page' : undefined}>Mi cuenta</a>
      </nav>
      <div id="contenido">
        {cuenta ? <Cuenta /> : detalle ? <Detalle id={detalle[1]} /> : catalogo ? <Catalogo /> : (
          <main className="contenedor"><h1>Página no encontrada</h1><a href="/catalogo">Volver al catálogo</a></main>
        )}
      </div>
    </>
  )
}

createRoot(document.getElementById('root')).render(<App />)

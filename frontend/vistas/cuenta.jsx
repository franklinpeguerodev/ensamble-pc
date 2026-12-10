import { useEffect, useState } from 'react'
import '../cuenta.css'
import Icono from '../componentes/Icono.jsx'

export default function Cuenta() {
  const [registro, setRegistro] = useState(false)
  const [usuario, setUsuario] = useState(null)
  const [mensaje, setMensaje] = useState('')
  const [mostrarPassword, setMostrarPassword] = useState(false)
  // Si hay un token, bloquea el formulario mientras el backend comprueba la sesión existente.
  const [ocupado, setOcupado] = useState(() => Boolean(sessionStorage.getItem('token')))

  useEffect(() => {
    const token = sessionStorage.getItem('token')
    if (!token) return
    const controller = new AbortController()
    async function restaurar() {
      try {
        // El token guardado puede haber vencido o estar revocado; el backend confirma la sesión.
        const respuesta = await fetch('/auth/sesion', {
          headers: { Authorization: 'Bearer ' + token }, signal: controller.signal
        })
        if (respuesta.status === 401) {
          sessionStorage.removeItem('token')
          setMensaje('Tu sesión venció. Inicia sesión de nuevo.')
          return
        }
        if (!respuesta.ok) throw new Error()
        setUsuario((await respuesta.json()).usuario)
      } catch {
        if (!controller.signal.aborted) setMensaje('No se pudo consultar la sesión.')
      } finally {
        if (!controller.signal.aborted) setOcupado(false)
      }
    }
    restaurar()
    // Cancela la consulta al salir de esta vista para evitar actualizar un componente desmontado.
    return () => controller.abort()
  }, [])

  async function enviar(evento) {
    evento.preventDefault()
    const formulario = evento.currentTarget
    // Lee los datos antes de deshabilitar los campos: FormData omite los controles deshabilitados.
    const datos = Object.fromEntries(new FormData(formulario))
    setOcupado(true)
    setMensaje('')
    try {
      const respuesta = await fetch(registro ? '/auth/registro' : '/auth/login', {
        method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(datos)
      })
      const resultado = await respuesta.json()
      if (!respuesta.ok) {
        setMensaje(resultado.mensaje)
        return
      }
      // Borra la contraseña tras una respuesta correcta para no dejarla en el formulario.
      formulario.elements.password.value = ''
      setMostrarPassword(false)
      if (registro) {
        // El registro crea la cuenta; el token se obtiene después mediante el login.
        setRegistro(false)
        setMensaje('Cuenta creada. Inicia sesión con tu correo.')
      } else {
        // Guarda el token por pestaña para que siga disponible tras navegar al catálogo.
        sessionStorage.setItem('token', resultado.token)
        // Navega sin activar el perfil aquí para evitar el destello de «Mi cuenta» antes del catálogo.
        window.location.assign('/catalogo')
      }
    } catch {
      setMensaje('No se pudo conectar con la tienda. Inténtalo de nuevo.')
    } finally {
      setOcupado(false)
    }
  }

  async function salir() {
    setOcupado(true)
    setMensaje('')
    try {
      const respuesta = await fetch('/auth/logout', {
        method: 'POST',
        headers: { Authorization: 'Bearer ' + sessionStorage.getItem('token') }
      })
      // Un 401 indica que la sesión ya no es válida; también permite limpiar el acceso local.
      if (!respuesta.ok && respuesta.status !== 401) throw new Error()
      sessionStorage.removeItem('token')
      setUsuario(null)
    } catch {
      setMensaje('No se pudo cerrar la sesión. Inténtalo de nuevo.')
    } finally {
      setOcupado(false)
    }
  }

  // El perfil muestra los datos confirmados por el backend al restaurar la sesión.
  if (usuario) return (
    <div className="pagina-perfil">
      <main className="perfil-contenido">
        <section className="cuenta-sesion" aria-labelledby="titulo-cuenta" aria-busy={ocupado}>
          <header className="perfil-cabecera">
            <span className="perfil-avatar"><Icono nombre="usuario" width="26" height="26" /></span>
            <div>
              <h1 id="titulo-cuenta">Mi cuenta</h1>
              <p>Información de tu perfil y acceso en la tienda</p>
            </div>
          </header>
          <dl className="perfil-datos">
            <div className="perfil-dato">
              <Icono nombre="usuario" />
              <div><dt>Nombre completo</dt><dd>{usuario.nombre}</dd></div>
            </div>
            <div className="perfil-dato">
              <Icono nombre="correo" />
              <div><dt>Correo electrónico</dt><dd>{usuario.email}</dd></div>
            </div>
            <div className="perfil-dato">
              <Icono nombre="escudo" />
              <div><dt>Rol</dt><dd><span className="perfil-rol">{usuario.rol === 'admin' ? 'Administrador' : 'Cliente'}</span></dd></div>
            </div>
          </dl>
          <div className="perfil-acciones">

            {/* Acceso exclusivo al panel administrativo */}
            {usuario.rol === 'admin' && (
              <button
                className="cuenta-boton cuenta-primario"
                type="button"
                disabled={ocupado}
                onClick={() => window.location.assign('/panel-admin')}
              >
                <Icono nombre="escudo" />
                Panel administrativo
              </button>
            )}

            <button className="perfil-salir" disabled={ocupado} onClick={salir}>
              <Icono nombre="salir" />{ocupado ? 'Cerrando sesión…' : 'Cerrar sesión'}
            </button>
          </div>
          {mensaje && <p className="cuenta-mensaje" role="status">{mensaje}</p>}
        </section>
      </main>
      <footer className="perfil-pie">Ensamble PC © {new Date().getFullYear()} · Tienda en Línea de Componentes y Accesorios<span> · República Dominicana · Precios en RD$</span></footer>
    </div>
  )

  return (
    <main className="cuenta" aria-busy={ocupado}>
      <span className="cuenta-bienvenida">{registro ? '¡Únete a Ensamble PC!' : '¡Bienvenido de nuevo!'}</span>
      <h1>{registro ? 'Crear cuenta' : 'Iniciar sesión'}</h1>
      <p className="cuenta-descripcion">{registro ? 'Crea tu cuenta y empieza a preparar tu próximo equipo.' : 'Accede a tu cuenta y encuentra lo que tu equipo necesita.'}</p>
        <form onSubmit={enviar} aria-busy={ocupado}>
          {registro && <div className="cuenta-campo">
            <label htmlFor="nombre">Nombre</label>
            <div className="cuenta-input"><Icono nombre="usuario" /><input id="nombre" name="nombre" placeholder="Tu nombre" autoComplete="name" required disabled={ocupado} /></div>
          </div>}
          <div className="cuenta-campo">
            <label htmlFor="email">Correo electrónico</label>
            <div className="cuenta-input"><Icono nombre="correo" /><input id="email" type="email" name="email" placeholder="ejemplo@correo.com" autoComplete="username" required disabled={ocupado} /></div>
          </div>
          <div className="cuenta-campo">
            <label htmlFor="password">Contraseña</label>
            <div className="cuenta-input"><Icono nombre="candado" />
              <input id="password" type={mostrarPassword ? 'text' : 'password'} name="password" placeholder={registro ? 'Mínimo 8 caracteres' : 'Tu contraseña'} minLength={registro ? 8 : 1}
                autoComplete={registro ? 'new-password' : 'current-password'} required disabled={ocupado} aria-describedby={registro ? 'password-ayuda' : undefined} />
              <button className="cuenta-ver-password" type="button" aria-label={mostrarPassword ? 'Ocultar contraseña' : 'Mostrar contraseña'} aria-pressed={mostrarPassword}
                onClick={() => setMostrarPassword(!mostrarPassword)}><Icono nombre={mostrarPassword ? 'ojo' : 'ocultar'} /></button>
            </div>
            {registro && <small id="password-ayuda" className="cuenta-ayuda">Usa al menos 8 caracteres.</small>}
          </div>
          <button className="cuenta-boton cuenta-primario" disabled={ocupado}><Icono nombre={registro ? 'usuario' : 'entrar'} />{ocupado ? 'Un momento…' : registro ? 'Crear cuenta' : 'Iniciar sesión'}</button>
          <div className="cuenta-separador"><span>{registro ? '¿Ya tienes una cuenta?' : '¿No tienes una cuenta?'}</span></div>
          <button className="cuenta-boton cuenta-secundario" type="button" disabled={ocupado} onClick={() => {
            setRegistro(!registro)
            setMensaje('')
            setMostrarPassword(false)
          }}>{registro ? 'Iniciar sesión' : 'Crear cuenta'}</button>
        </form>
      {mensaje && <p className="cuenta-mensaje" role="status">{mensaje}</p>}
    </main>
  )
}
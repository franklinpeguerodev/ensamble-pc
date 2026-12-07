import { useEffect, useState } from 'react'
import '../cuenta.css'

export default function Cuenta({ irAlCatalogo = false }) {
  const [registro, setRegistro] = useState(false)
  const [usuario, setUsuario] = useState(null)
  const [mensaje, setMensaje] = useState('')
  const [ocupado, setOcupado] = useState(() => Boolean(sessionStorage.getItem('token')))

  useEffect(() => {
    const token = sessionStorage.getItem('token')
    if (!token) return
    const controller = new AbortController()
    async function restaurar() {
      try {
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
        if (irAlCatalogo) window.location.replace('/catalogo')
      } catch {
        if (!controller.signal.aborted) setMensaje('No se pudo consultar la sesión.')
      } finally {
        if (!controller.signal.aborted) setOcupado(false)
      }
    }
    restaurar()
    return () => controller.abort()
  }, [irAlCatalogo])

  async function enviar(evento) {
    evento.preventDefault()
    const formulario = evento.currentTarget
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
      formulario.elements.password.value = ''
      if (registro) {
        setRegistro(false)
        setMensaje('Cuenta creada. Inicia sesión con tu correo.')
      } else {
        sessionStorage.setItem('token', resultado.token)
        setUsuario(resultado.usuario)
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
      if (!respuesta.ok && respuesta.status !== 401) throw new Error()
      sessionStorage.removeItem('token')
      setUsuario(null)
    } catch {
      setMensaje('No se pudo cerrar la sesión. Inténtalo de nuevo.')
    } finally {
      setOcupado(false)
    }
  }

  return (
    <main className="cuenta">
      <h1>{usuario ? 'Mi cuenta' : registro ? 'Crear cuenta' : 'Iniciar sesión'}</h1>
      {usuario ? (
        <>
          <p>{usuario.nombre} · {usuario.rol}</p>
          <button disabled={ocupado} onClick={salir}>Cerrar sesión</button>
        </>
      ) : (
        <form onSubmit={enviar} aria-busy={ocupado}>
          {registro && <label>Nombre<input name="nombre" autoComplete="name" required /></label>}
          <label>Correo electrónico<input type="email" name="email" autoComplete="username" required /></label>
          <label>Contraseña<input type="password" name="password" minLength={registro ? 8 : 1}
            autoComplete={registro ? 'new-password' : 'current-password'} required /></label>
          <button disabled={ocupado}>{registro ? 'Registrarme' : 'Iniciar sesión'}</button>{' '}
          <button type="button" disabled={ocupado} onClick={() => {
            setRegistro(!registro)
            setMensaje('')
          }}>{registro ? 'Ya tengo cuenta' : 'Crear cuenta'}</button>
        </form>
      )}
      <p role="status">{mensaje}</p>
    </main>
  )
}


import { useEffect, useState } from 'react'
import './admin.css'
import AdminProductos from './adminProductos.jsx'

const estados = [
  'pendiente',
  'enviado',
  'entregado',
  'cancelado'
]

export default function Admin() {
  const [pedidos, setPedidos] = useState([])
  const [usuario, setUsuario] = useState(null)
  const [cargando, setCargando] = useState(true)
  const [mensaje, setMensaje] = useState('')
  const [actualizando, setActualizando] = useState(false)

  async function cambiarEstado(id, estado) {
    setActualizando(true)
    setMensaje('')

    try {
      const respuesta = await fetch(`/admin/pedidos/${id}`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          Authorization: 'Bearer ' + sessionStorage.getItem('token')
        },
        body: JSON.stringify({ estado })
      })

      const resultado = await respuesta.json()

      if (!respuesta.ok) {
        throw new Error(resultado.mensaje || 'No se pudo actualizar el estado.')
      }

      setPedidos(anteriores =>
        anteriores.map(pedido =>
          pedido._id === id ? { ...pedido, estado } : pedido
        )
      )

      setMensaje('Estado actualizado correctamente.')
    } catch (error) {
      setMensaje(error.message)
    } finally {
      setActualizando(false)
    }
  }

  useEffect(() => {
    const token = sessionStorage.getItem('token')

    if (!token) {
      setMensaje('Debes iniciar sesión como administrador.')
      setCargando(false)
      return
    }

    const controller = new AbortController()

    async function cargarPedidos() {
      try {
        const headers = { Authorization: 'Bearer ' + token }

        const sesion = await fetch('/auth/sesion', {
          headers,
          signal: controller.signal
        })

        if (sesion.status === 401) {
          sessionStorage.removeItem('token')
          throw new Error('Tu sesión venció. Inicia sesión nuevamente.')
        }

        if (!sesion.ok) {
          throw new Error('No se pudo verificar la sesión.')
        }

        const datos = await sesion.json()

        if (datos.usuario.rol !== 'admin') {
          throw new Error('No tienes permisos de administrador.')
        }

        setUsuario(datos.usuario)

        const respuesta = await fetch('/admin/pedidos', {
          headers,
          signal: controller.signal
        })

        if (!respuesta.ok) {
          throw new Error('No se pudieron cargar los pedidos.')
        }

        const resultado = await respuesta.json()
        setPedidos(resultado.pedidos)

      } catch (error) {
        if (!controller.signal.aborted) {
          setMensaje(error.message)
        }
      } finally {
        if (!controller.signal.aborted) {
          setCargando(false)
        }
      }
    }

    cargarPedidos()

    return () => controller.abort()
  }, [])

  const ingresos = pedidos
    .filter(p => p.estado !== 'cancelado')
    .reduce((total, p) => total + p.total, 0)

  const pendientes = pedidos.filter(
    p => p.estado === 'pendiente'
  ).length

  if (cargando) {
    return (
      <main className="panel-admin">
        <p>Cargando panel administrativo...</p>
      </main>
    )
  }

  if (!usuario) {
    return (
      <main className="panel-admin">
        <h1>Acceso restringido</h1>
        <p>{mensaje}</p>
        <a href="/cuenta">Ir a mi cuenta</a>
      </main>
    )
  }

  return (
    <main className="panel-admin">
      <div className="admin-encabezado">
        <span>ENSAMBLE PC / ADMINISTRACIÓN</span>
        <h1>Panel administrativo</h1>
        <p>Bienvenido, {usuario.nombre}.</p>
      </div>

      {mensaje && <p role="status">{mensaje}</p>}

      <section className="admin-resumen">
        <article>
          <p>Total de pedidos</p>
          <strong>{pedidos.length}</strong>
        </article>

        <article>
          <p>Pedidos pendientes</p>
          <strong>{pendientes}</strong>
        </article>

        <article>
          <p>Importe de pedidos activos</p>
          <strong>RD$ {ingresos.toLocaleString('es-DO')}</strong>
        </article>
      </section>

      <section className="admin-pedidos">
        <h2>Gestión de pedidos</h2>

        <div className="admin-tabla">
          <table>
            <thead>
              <tr>
                <th>Pedido</th>
                <th>Cliente</th>
                <th>Fecha</th>
                <th>Total</th>
                <th>Estado</th>
              </tr>
            </thead>

            <tbody>
              {pedidos.map(pedido => (
                <tr key={pedido._id}>
                  <td>#{pedido._id.slice(-8)}</td>
                  <td>{pedido.usuario?.nombre || 'Sin usuario'}</td>
                  <td>
                    {new Date(pedido.fecha).toLocaleDateString()}
                  </td>
                  <td>RD$ {pedido.total.toLocaleString('es-DO')}</td>
                  <td>
                    <select
                      value={pedido.estado}
                      aria-label="Estado del pedido"
                      disabled={actualizando}
                      onChange={evento =>
                        cambiarEstado(pedido._id, evento.target.value)
                      }
                    >
                      {estados.map(estado => (
                        <option key={estado} value={estado}>
                          {estado}
                        </option>
                      ))}
                    </select>
                  </td>
                </tr>
              ))}

              {pedidos.length === 0 && (
                <tr>
                  <td colSpan="5" className="admin-vacio">
                    No hay pedidos para mostrar.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
       </section>

      <AdminProductos />

    </main>
  )
}
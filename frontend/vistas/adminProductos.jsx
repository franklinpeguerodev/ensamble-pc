import { useEffect, useState } from 'react'
import './adminProductos.css'
import { peticionProtegida } from '../autenticacion.js'

const formularioInicial = {
  nombre: '',
  descripcion: '',
  precio: '',
  categoria: '',
  stock: ''
}

export default function AdminProductos() {
  const [productos, setProductos] = useState([])
  const [formulario, setFormulario] = useState(formularioInicial)
  const [imagen, setImagen] = useState(null)
  const [editando, setEditando] = useState(null)
  const [mensaje, setMensaje] = useState('')
  const [ocupado, setOcupado] = useState(false)
  const [cargando, setCargando] = useState(true)
  const [autorizado, setAutorizado] = useState(false)
  const [claveImagen, setClaveImagen] = useState(0)

  async function cargarProductos(signal) {
    const respuesta = await fetch('/productos', { signal })
    if (!respuesta.ok) {
      throw new Error('No se pudieron cargar los productos.')
    }

    const datos = await respuesta.json()
    setProductos(datos.productos)
  }

  useEffect(() => {
    const controller = new AbortController()
    async function iniciar() {
      try {
        const respuesta = await peticionProtegida('/auth/sesion', {
          signal: controller.signal
        })

        if (!respuesta) return
        if (!respuesta.ok) {
          throw new Error('Debes iniciar sesión como administrador.')
        }

        const datos = await respuesta.json()

        if (datos.usuario.rol !== 'admin') {
          throw new Error('Acceso denegado. No tienes permisos de administrador.')
        }

        setAutorizado(true)
        await cargarProductos(controller.signal)
      } catch (error) {
        if (!controller.signal.aborted) setMensaje(error.message)
      } finally {
        if (!controller.signal.aborted) setCargando(false)
      }
    }

    iniciar()
    return () => controller.abort()
  }, [])

  function cambiarCampo(evento) {
    const { name, value } = evento.target

    setFormulario(anterior => ({
      ...anterior,
      [name]: value
    }))
  }

  function limpiarFormulario() {
    setFormulario({ ...formularioInicial })
    setImagen(null)
    setEditando(null)
    setClaveImagen(anterior => anterior + 1)
  }

  function editarProducto(producto) {
    setEditando(producto._id)

    setFormulario({
      nombre: producto.nombre,
      descripcion: producto.descripcion,
      precio: producto.precio,
      categoria: producto.categoria,
      stock: producto.stock
    })

    setImagen(null)
    setClaveImagen(anterior => anterior + 1)
    setMensaje('')
  }

  async function guardarProducto(evento) {
    evento.preventDefault()
    setOcupado(true)
    setMensaje('')

    try {
      const datos = new FormData()

      Object.entries(formulario).forEach(([campo, valor]) => {
        datos.append(campo, valor)
      })

      if (imagen) {
        datos.append('imagen', imagen)
      }

      const respuesta = await peticionProtegida(
        editando ? `/productos/${editando}` : '/productos',
        {
          method: editando ? 'PUT' : 'POST',
          body: datos
        }
      )

      if (!respuesta) return
      const resultado = await respuesta.json()

      if (!respuesta.ok) {
        throw new Error(resultado.mensaje || 'No se pudo guardar el producto.')
      }

      const mensajeExito = editando
        ? 'Producto actualizado correctamente.'
        : 'Producto creado correctamente.'

      limpiarFormulario()

      try {
        await cargarProductos()
        setMensaje(mensajeExito)
      } catch {
        setMensaje(mensajeExito + ' Recarga la página para actualizar la lista.')
      }
    } catch (error) {
      setMensaje(error.message)
    } finally {
      setOcupado(false)
    }
  }

  async function eliminarProducto(producto) {
    const confirmar = window.confirm(
      `¿Seguro que deseas eliminar ${producto.nombre}?`
    )

    if (!confirmar) return

    setOcupado(true)
    setMensaje('')

    try {
      const respuesta = await peticionProtegida(`/productos/${producto._id}`, {
        method: 'DELETE'
      })

      if (!respuesta) return
      const resultado = await respuesta.json()

      if (!respuesta.ok) {
        throw new Error(resultado.mensaje || 'No se pudo eliminar el producto.')
      }

      if (editando === producto._id) {
        limpiarFormulario()
      }

      setProductos(anterior =>
        anterior.filter(p => p._id !== producto._id)
      )

      setMensaje('Producto eliminado correctamente.')
    } catch (error) {
      setMensaje(error.message)
    } finally {
      setOcupado(false)
    }
  }

  if (cargando) {
    return <p>Cargando productos...</p>
  }

  if (!autorizado) {
    return (
      <section className="admin-productos">
        <h2>Acceso restringido</h2>
        <p>{mensaje}</p>
        <a href="/cuenta">Ir a mi cuenta</a>
      </section>
    )
  }

  return (
    <section className="admin-productos">
      <div className="productos-admin-cabecera">
        <h2>Gestión de productos</h2>
        <p>Administra el catálogo y las existencias de la tienda.</p>
      </div>

      {mensaje && (
        <p className="productos-admin-mensaje" role="status">
          {mensaje}
        </p>
      )}

      <form
        className="productos-admin-formulario"
        onSubmit={guardarProducto}
      >
        <h3>
          {editando ? 'Editar producto' : 'Agregar producto'}
        </h3>

        <fieldset disabled={ocupado}>
          <div className="productos-admin-campos">

            <label>
              Nombre
              <input
                name="nombre"
                value={formulario.nombre}
                onChange={cambiarCampo}
                maxLength={120}
                required
              />
            </label>

            <label>
              Categoría
              <input
                name="categoria"
                value={formulario.categoria}
                onChange={cambiarCampo}
                maxLength={80}
                required
              />
            </label>

            <label>
              Precio (RD$)
              <input
                type="number"
                name="precio"
                min="0.01"
                step="0.01"
                value={formulario.precio}
                onChange={cambiarCampo}
                required
              />
            </label>

            <label>
              Stock
              <input
                type="number"
                name="stock"
                min="0"
                step="1"
                value={formulario.stock}
                onChange={cambiarCampo}
                required
              />
            </label>

            <label className="campo-completo">
              Descripción
              <textarea
                name="descripcion"
                value={formulario.descripcion}
                onChange={cambiarCampo}
                maxLength={5000}
                rows={4}
                required
              />
            </label>

            <label className="campo-completo">
              Imagen del producto
              <input
                key={claveImagen}
                type="file"
                accept="image/jpeg,image/png,image/webp"
                required={!editando}
                onChange={evento => {
                  setImagen(evento.target.files[0] || null)
                }}
              />
              <small>
                JPEG, PNG o WebP. Máximo 2 MiB.
                {editando && ' Deja vacío para conservar la imagen actual.'}
              </small>
            </label>

          </div>

          <div className="productos-admin-acciones">
            <button type="submit" className="producto-guardar">
              {ocupado
                ? 'Procesando...'
                : editando
                  ? 'Guardar cambios'
                  : 'Agregar producto'}
            </button>

            {editando && (
              <button
                type="button"
                className="producto-cancelar"
                onClick={limpiarFormulario}
              >
                Cancelar edición
              </button>
            )}
          </div>
        </fieldset>
      </form>

      <div className="productos-admin-listado">
        <h3>Productos registrados ({productos.length})</h3>

        <div className="productos-admin-tabla">
          <table>
            <thead>
              <tr>
                <th>Imagen</th>
                <th>Producto</th>
                <th>Categoría</th>
                <th>Precio</th>
                <th>Stock</th>
                <th>Acciones</th>
              </tr>
            </thead>

            <tbody>
              {productos.map(producto => (
                <tr key={producto._id}>
                  <td>
                    <img
                      src={producto.imagen}
                      alt={producto.nombre}
                    />
                  </td>

                  <td>{producto.nombre}</td>
                  <td>{producto.categoria}</td>

                  <td>
                    RD$ {producto.precio.toLocaleString('es-DO')}
                  </td>

                  <td>{producto.stock}</td>

                  <td>
                    <div className="producto-botones">
                      <button
                        type="button"
                        className="producto-editar"
                        disabled={ocupado}
                        onClick={() => editarProducto(producto)}
                      >
                        Editar
                      </button>

                      <button
                        type="button"
                        className="producto-eliminar"
                        disabled={ocupado}
                        onClick={() => eliminarProducto(producto)}
                      >
                        Eliminar
                      </button>
                    </div>
                  </td>
                </tr>
              ))}

              {productos.length === 0 && (
                <tr>
                  <td colSpan="6">
                    No hay productos registrados.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </section>
  )
}

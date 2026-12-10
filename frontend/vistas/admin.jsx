import { useState } from 'react'
import './admin.css'

const estados = [
  'pendiente',
  'enviado',
  'entregado',
  'cancelado'
]

export default function Admin() {
  const [pedidos, setPedidos] = useState([])

  const ingresos = pedidos
    .filter(p => p.estado !== 'cancelado')
    .reduce((total, p) => total + p.total, 0)

  const pendientes = pedidos.filter(
    p => p.estado === 'pendiente'
  ).length

  return (
    <main className="panel-admin">
      <div className="admin-encabezado">
        <span>ENSAMBLE PC / ADMINISTRACIÓN</span>
        <h1>Panel administrativo</h1>
        <p>Consulta y administra los pedidos de la tienda.</p>
      </div>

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
                      disabled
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
    </main>
  )
}
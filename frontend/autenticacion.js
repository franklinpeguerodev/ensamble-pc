// Se usa solo en peticiones protegidas; login y catálogo conservan su manejo propio.
export function obtenerTokenProtegido() {
  const token = sessionStorage.getItem('token')
  if (!token) window.location.replace('/cuenta')
  return token
}

export function manejarRespuestaProtegida(respuesta) {
  if (respuesta.status !== 401) return true
  sessionStorage.removeItem('token')
  window.location.replace('/cuenta')
  return false
}

// null indica una redirección: el llamador debe detenerse antes de leer datos o mostrar éxito.
export async function peticionProtegida(url, opciones = {}) {
  const token = obtenerTokenProtegido()
  if (!token) return null

  const headers = new Headers(opciones.headers)
  headers.set('Authorization', 'Bearer ' + token)
  let respuesta
  try {
    respuesta = await fetch(url, { ...opciones, headers })
  } catch (error) {
    if (error.name === 'AbortError') throw error
    throw new Error('No se pudo conectar con la tienda. Inténtalo de nuevo.')
  }

  // Comprueba el estado antes del JSON: un 401 también puede tener un cuerpo vacío.
  if (!manejarRespuestaProtegida(respuesta)) return null
  if (respuesta.status === 403) throw new Error('Acceso denegado. No tienes permisos para realizar esta operación.')
  if (respuesta.status >= 500) throw new Error('No se pudo completar la operación por un error del servidor. Inténtalo de nuevo.')
  return respuesta
}

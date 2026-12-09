const jwt = require('jsonwebtoken')
const Usuario = require('../models/Usuario')
const Sesion = require('../models/Sesion')
const { isObjectIdOrHexString } = require('mongoose')

async function autenticar(req, res, next) {
  const token = /^Bearer ([^\s]+)$/i.exec(req.get('authorization') || '')?.[1]
  let datos
  try {
    datos = jwt.verify(token, process.env.JWT_SECRET, { algorithms: ['HS256'] })
  } catch {
    return res.status(401).json({ mensaje: 'Inicia sesión de nuevo.' })
  }
  if (!isObjectIdOrHexString(datos.sub) || !isObjectIdOrHexString(datos.jti)) {
    return res.status(401).json({ mensaje: 'Sesión inválida. Inicia sesión de nuevo.' })
  }
  const sesion = await Sesion.findOne({
    _id: datos.jti,
    usuarioId: datos.sub,
    revocadaEn: null,
    expiraEn: { $gt: new Date() }
  })
  if (!sesion) return res.status(401).json({ mensaje: 'La sesión terminó. Inicia sesión de nuevo.' })
  const usuario = await Usuario.findById(datos.sub)
  if (!usuario) return res.status(401).json({ mensaje: 'Usuario desconocido.' })
  req.usuario = usuario
  req.sesionId = sesion._id
  next()
}

function exigirRol(rol) {
  return (req, res, next) => req.usuario.rol === rol
    ? next()
    : res.status(403).json({ mensaje: 'Tu cuenta no tiene permiso para esta acción.' })
}
module.exports = { autenticar, exigirRol }

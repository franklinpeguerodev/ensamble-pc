const bcrypt = require('bcryptjs')
const jwt = require('jsonwebtoken')
const Usuario = require('../models/Usuario')
const Sesion = require('../models/Sesion')
const { Types } = require('mongoose')

function perfil({ _id, nombre, email, rol }) {
  return { id: _id, nombre, email, rol }
}

async function registrar(req, res) {
  const { nombre, email, password } = req.body || {}
  if (typeof nombre !== 'string' || !nombre.trim() || typeof email !== 'string' ||
      !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim()) || typeof password !== 'string' ||
      password.length < 8 || Buffer.byteLength(password) > 72) {
    return res.status(400).json({ mensaje: 'Revisa el nombre, el correo y la contraseña (mínimo 8 caracteres y máximo 72 bytes).' })
  }
  try {
    const usuario = await Usuario.create({ nombre, email, password, rol: 'cliente' })
    res.status(201).json({ usuario: perfil(usuario) })
  } catch (error) {
    if (error.code === 11000) return res.status(409).json({ mensaje: 'Ese correo ya está registrado.' })
    throw error
  }
}

async function ingresar(req, res) {
  const { email, password } = req.body || {}
  if (typeof email !== 'string' || typeof password !== 'string' || !password) {
    return res.status(400).json({ mensaje: 'Introduce tu correo y contraseña.' })
  }
  const usuario = await Usuario.findOne({ email: email.trim().toLowerCase() }).select('+password')
  if (!usuario || !await bcrypt.compare(password, usuario.password)) {
    return res.status(401).json({ mensaje: 'Correo o contraseña incorrectos.' })
  }
  const sesionId = new Types.ObjectId()
  const token = jwt.sign({}, process.env.JWT_SECRET, {
    subject: String(usuario._id),
    jwtid: String(sesionId),
    expiresIn: process.env.JWT_EXPIRES_IN || '2h',
    algorithm: 'HS256'
  })
  const { exp } = jwt.decode(token)
  await Sesion.create({
    _id: sesionId,
    usuarioId: usuario._id,
    expiraEn: new Date(exp * 1000)
  })
  res.json({ token, usuario: perfil(usuario) })
}

async function salir(req, res) {
  await Sesion.updateOne(
    { _id: req.sesionId, usuarioId: req.usuario._id, revocadaEn: null },
    { $set: { revocadaEn: new Date() } }
  )
  res.sendStatus(204)
}

module.exports = { registrar, ingresar, salir, perfil }

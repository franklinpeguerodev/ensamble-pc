const mongoose = require('mongoose')

const sesionSchema = new mongoose.Schema({
  usuarioId: { type: mongoose.Schema.Types.ObjectId, ref: 'Usuario', required: true },
  creadaEn: { type: Date, default: Date.now },
  expiraEn: { type: Date, required: true },
  revocadaEn: { type: Date, default: null }
}, { collection: 'sesiones' })

sesionSchema.index({ expiraEn: 1 }, { expireAfterSeconds: 0 })

module.exports = mongoose.model('Sesion', sesionSchema)

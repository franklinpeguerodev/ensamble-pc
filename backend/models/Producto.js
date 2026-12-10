const mongoose = require('mongoose')

const productoSchema = new mongoose.Schema({
  nombre: { type: String, required: true, trim: true, maxlength: 120 },
  descripcion: { type: String, required: true, trim: true, maxlength: 5000 },
  precio: { type: Number, required: true, validate: {
    validator: valor => Number.isFinite(valor) && valor >= 0.01 && Math.abs(valor * 100 - Math.round(valor * 100)) < 1e-6,
    message: 'El precio debe ser de al menos 0.01 y tener como máximo dos decimales.'
  } },
  categoria: { type: String, required: true, trim: true, maxlength: 80 },
  stock: { type: Number, required: true, min: 0, validate: Number.isSafeInteger },
  imagen: { type: String, required: true, match: /^\/uploads\/[a-zA-Z0-9-]+\.(jpg|png|webp)$/ },
  fechaCreacion: { type: Date, default: Date.now, immutable: true }
}, { versionKey: false })

module.exports = mongoose.model('Producto', productoSchema)

// Mismo formato dominicano que usa el catálogo.
const numero = new Intl.NumberFormat('es-DO', { minimumFractionDigits: 2, maximumFractionDigits: 2 })
const momento = new Intl.DateTimeFormat('es-DO', { dateStyle: 'medium', timeStyle: 'short' })

export const precio = valor => 'RD$ ' + numero.format(valor)
export const fecha = valor => momento.format(new Date(valor))

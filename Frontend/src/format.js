// Formato numérico colombiano (coma decimal) para todo el dashboard.
const entero = new Intl.NumberFormat('es-CO')
const decimal = new Intl.NumberFormat('es-CO', { minimumFractionDigits: 1, maximumFractionDigits: 1 })
const dosDecimales = new Intl.NumberFormat('es-CO', { minimumFractionDigits: 2, maximumFractionDigits: 2 })

export const fmtEntero = (n) => (n === null || n === undefined ? '—' : entero.format(n))
export const fmtPorcentaje = (n) => (n === null || n === undefined ? '—' : `${decimal.format(n)} %`)
export const fmtPapa = (n) => (n === null || n === undefined ? '—' : dosDecimales.format(n))
const fechaHora = new Intl.DateTimeFormat('es-CO', { dateStyle: 'long', timeStyle: 'short' })

export const fmtFechaHora = (iso) => (iso ? fechaHora.format(new Date(iso)) : '—')
export const fmtDecimal = (n) => (n === null || n === undefined ? '—' : decimal.format(n))

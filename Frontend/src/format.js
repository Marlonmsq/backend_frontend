// Formato numérico colombiano (coma decimal) para todo el dashboard.
const entero = new Intl.NumberFormat('es-CO')
const decimal = new Intl.NumberFormat('es-CO', { minimumFractionDigits: 1, maximumFractionDigits: 1 })
const dosDecimales = new Intl.NumberFormat('es-CO', { minimumFractionDigits: 2, maximumFractionDigits: 2 })

export const fmtEntero = (n) => (n === null || n === undefined ? '—' : entero.format(n))
export const fmtPorcentaje = (n) => (n === null || n === undefined ? '—' : `${decimal.format(n)} %`)
export const fmtPapa = (n) => (n === null || n === undefined ? '—' : dosDecimales.format(n))
export const fmtDecimal = (n) => (n === null || n === undefined ? '—' : decimal.format(n))

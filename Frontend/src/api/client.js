// Cliente de la API REST del dashboard. Toda la comunicación con el backend pasa por aquí.

export const API_URL = (import.meta.env.VITE_API_URL ?? 'http://localhost:8001/api/v1').replace(/\/+$/, '')

/** Error con un mensaje listo para mostrar al usuario. */
export class ApiError extends Error {
  constructor(message, { status = 0, codigo = 'sin_conexion', detalles = null } = {}) {
    super(message)
    this.name = 'ApiError'
    this.status = status
    this.codigo = codigo
    this.detalles = detalles
  }
}

/** Arma la URL de un endpoint, omitiendo los filtros vacíos. */
export function buildUrl(path, params = {}) {
  const query = new URLSearchParams()
  Object.entries(params).forEach(([clave, valor]) => {
    if (valor !== undefined && valor !== null && valor !== '') query.set(clave, valor)
  })
  const qs = query.toString()
  return `${API_URL}/${path.replace(/^\/+/, '')}${qs ? `?${qs}` : ''}`
}

// Caché en memoria: evita repetir la misma petición mientras el usuario cambia filtros de ida y vuelta.
const CACHE_TTL_MS = 60_000
const cache = new Map()

export function clearCache() {
  cache.clear()
}

/**
 * GET a la API. Devuelve { data, meta } o lanza ApiError con un mensaje en español:
 * - sin conexión o CORS: «No fue posible conectarse con la API…»
 * - 4xx/5xx: el mensaje que envía la API en error.mensaje (y los detalles de validación, si los hay).
 */
export async function getJson(path, params = {}, { signal, useCache = true } = {}) {
  const url = buildUrl(path, params)

  const guardado = cache.get(url)
  if (useCache && guardado && Date.now() - guardado.at < CACHE_TTL_MS) return guardado.body

  let response
  try {
    response = await fetch(url, { headers: { Accept: 'application/json' }, signal })
  } catch (error) {
    if (error.name === 'AbortError') throw error
    throw new ApiError('No fue posible conectarse con la API. Verifique que el servidor esté en ejecución.')
  }

  let body = null
  try {
    body = await response.json()
  } catch {
    // Respuesta vacía o no JSON: se trata abajo según el código HTTP.
  }

  if (!response.ok) {
    const detalles = body?.error?.detalles ?? null
    const primerDetalle = detalles ? Object.values(detalles).flat()[0] : null
    throw new ApiError(primerDetalle ?? body?.error?.mensaje ?? `La API respondió con un error (${response.status}).`, {
      status: response.status,
      codigo: body?.error?.codigo ?? 'error_http',
      detalles,
    })
  }

  if (!body || !('data' in body)) {
    throw new ApiError('La API devolvió una respuesta con un formato inesperado.', { status: response.status, codigo: 'formato_invalido' })
  }

  cache.set(url, { at: Date.now(), body })
  return body
}

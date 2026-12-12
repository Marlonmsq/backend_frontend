import { useCallback, useEffect, useRef, useState } from 'react'
import { getJson } from '../api/client'

/**
 * Consulta un endpoint y se vuelve a ejecutar cuando cambian los filtros. Cancela la petición anterior si el usuario
 * cambia de filtro antes de que llegue la respuesta, para que nunca se pinten datos de un filtro viejo.
 * `reload()` repite la consulta saltándose la caché (se usa en el botón «Reintentar»).
 *
 * «loading» no se guarda en el estado: se deduce comparando la consulta pedida con la que ya tiene respuesta.
 * Mientras llega la nueva respuesta se conservan los datos anteriores, para que el gráfico no parpadee.
 *
 * @returns {{ data: any, meta: object|null, loading: boolean, error: import('../api/client').ApiError|null, reload: () => void }}
 */
export function useApi(path, params = {}) {
  const [intento, setIntento] = useState(0)
  const [resultado, setResultado] = useState({ clave: null, data: null, meta: null, error: null })
  const saltarCache = useRef(false)
  const parametros = JSON.stringify(params)
  const clave = `${path}|${parametros}|${intento}`

  useEffect(() => {
    const controller = new AbortController()
    const useCache = !saltarCache.current
    saltarCache.current = false

    getJson(path, JSON.parse(parametros), { signal: controller.signal, useCache })
      .then((body) => setResultado({ clave, data: body.data, meta: body.meta ?? null, error: null }))
      .catch((error) => {
        if (error.name === 'AbortError') return
        setResultado({ clave, data: null, meta: null, error })
      })

    return () => controller.abort()
  }, [path, parametros, clave])

  const reload = useCallback(() => {
    saltarCache.current = true
    setIntento((n) => n + 1)
  }, [])

  const loading = resultado.clave !== clave

  return {
    data: resultado.data,
    meta: resultado.meta,
    error: loading ? null : resultado.error,
    loading,
    reload,
  }
}

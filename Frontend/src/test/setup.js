import '@testing-library/jest-dom/vitest'
import { cleanup } from '@testing-library/react'
import { afterEach, vi } from 'vitest'
import { clearCache } from '../api/client'

afterEach(() => {
  cleanup()
  clearCache()
  vi.restoreAllMocks()
})

/** Simula fetch con un mapa { 'ruta?query': [status, body] } o una función. */
export function mockFetch(respuestas) {
  return vi.spyOn(globalThis, 'fetch').mockImplementation(async (url) => {
    const ruta = String(url).replace('http://api.test/api/v1/', '')
    const respuesta = typeof respuestas === 'function' ? respuestas(ruta) : respuestas[ruta]
    if (respuesta instanceof Error) throw respuesta
    if (!respuesta) return new Response(JSON.stringify({ error: { mensaje: 'No encontrado' } }), { status: 404 })
    const [status, body] = respuesta
    return new Response(JSON.stringify(body), { status, headers: { 'Content-Type': 'application/json' } })
  })
}

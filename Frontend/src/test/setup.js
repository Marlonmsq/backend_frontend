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

/** Respuestas de ejemplo con la forma real de cada endpoint, para pruebas que montan el dashboard completo. */
export const RESPUESTAS = {
  filtros: { cohortes: ['2024-1'], estados: [{ valor: 'activo', etiqueta: 'Activo' }], periodos: [] },
  resumen: {
    total_estudiantes: 20, en_riesgo: { cantidad: 2, porcentaje: 10 }, papa_promedio: 3.6,
    papa_bajo_umbral: { umbral: 3, cantidad: 1, porcentaje: 5 }, avance_promedio: 45, alertas_abiertas: 3,
    con_experiencias_validadas: { cantidad: 4, porcentaje: 20 }, trabajos_grado_en_curso: 2, practicas_activas: 3,
  },
  'practicas/resumen': {
    total: 6, estudiantes_con_practica: { cantidad: 6, porcentaje: 30 },
    por_estado: [
      { estado: 'en_curso', etiqueta: 'En curso', cantidad: 3 },
      { estado: 'por_iniciar', etiqueta: 'Por iniciar', cantidad: 1 },
      { estado: 'finalizada', etiqueta: 'Finalizada', cantidad: 2 },
    ],
    duracion_promedio_meses: 5.5, con_evaluacion_jefe: { cantidad: 2, porcentaje: 33.3 },
    con_evaluacion_asesor: { cantidad: 1, porcentaje: 16.7 },
  },
  'practicas/por-categoria': {
    sector: [{ categoria: 'Tecnología', cantidad: 4, en_curso: 2 }, { categoria: 'Salud', cantidad: 2, en_curso: 1 }],
    tamano: [{ categoria: 'Grande', cantidad: 6, en_curso: 3 }],
  },
  'practicas/por-periodo': [
    { periodo: '2026-1', iniciadas: 3, en_curso: 3 },
    { periodo: '2026-2', iniciadas: 3, en_curso: 4 },
  ],
}

/** fetch simulado que responde RESPUESTAS[ruta] (sin query string) o, si no está, una lista vacía. */
export function mockApi(extra = {}) {
  const respuestas = { ...RESPUESTAS, ...extra }
  return mockFetch((ruta) => {
    const clave = ruta.split('?')[0]
    return [200, { data: clave in respuestas ? respuestas[clave] : [], meta: { suprimido: false } }]
  })
}

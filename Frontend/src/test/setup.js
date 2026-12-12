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
  'trayectoria/grado-y-practicas': {
    trabajos_grado: [
      { modalidad: 'pasantia', etiqueta: 'Pasantía', en_desarrollo: 2, en_evaluacion: 1, finalizado: 3, cancelado: 0, total: 6 },
      { modalidad: 'trabajo_investigativo', etiqueta: 'Trabajo investigativo', en_desarrollo: 1, en_evaluacion: 0, finalizado: 0, cancelado: 1, total: 2 },
    ],
    practicas: [],
  },
  'acompanamiento/resumen': {
    estudiantes_con_tutor: { cantidad: 8, porcentaje: 40 }, estudiantes_con_tutoria: { cantidad: 5, porcentaje: 25 },
    tutorias_total: 12,
    solicitudes_tutor: [
      { estado: 'pendiente', etiqueta: 'Pendiente', cantidad: 2 },
      { estado: 'aceptada', etiqueta: 'Aceptada', cantidad: 8 },
    ],
  },
  'rendimiento/saber-pro': {
    estudiantes_con_resultado: { cantidad: 12, porcentaje: 60 }, promedio: 178.4,
    rangos: [
      { rango: 'Menos de 150', desde: 0, hasta: 150, cantidad: 2 },
      { rango: '150 a 169', desde: 150, hasta: 170, cantidad: 3 },
      { rango: '170 a 189', desde: 170, hasta: 190, cantidad: 4 },
      { rango: '190 a 209', desde: 190, hasta: 210, cantidad: 2 },
      { rango: '210 o más', desde: 210, hasta: 300, cantidad: 1 },
    ],
  },
  'practicas/por-periodo': [
    { periodo: '2026-1', iniciadas: 3, en_curso: 3 },
    { periodo: '2026-2', iniciadas: 3, en_curso: 4 },
  ],
}

const METAS = {
  'trayectoria/grado-y-practicas': {
    estados_grado: { en_desarrollo: 'En desarrollo', en_evaluacion: 'En evaluación', finalizado: 'Finalizado', cancelado: 'Cancelado' },
  },
}

/** fetch simulado que responde RESPUESTAS[ruta] (sin query string) o, si no está, una lista vacía. */
export function mockApi(extra = {}) {
  const respuestas = { ...RESPUESTAS, ...extra }
  return mockFetch((ruta) => {
    const clave = ruta.split('?')[0]
    const meta = { suprimido: false, ...METAS[clave] }
    return [200, { data: clave in respuestas ? respuestas[clave] : [], meta }]
  })
}

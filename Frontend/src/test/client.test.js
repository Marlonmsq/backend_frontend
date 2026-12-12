import { describe, expect, it } from 'vitest'
import { ApiError, buildUrl, getJson } from '../api/client'
import { mockFetch } from './setup'

describe('buildUrl', () => {
  it('omite los filtros vacíos', () => {
    expect(buildUrl('resumen', { cohorte: '2024-1', estado: '' })).toBe('http://api.test/api/v1/resumen?cohorte=2024-1')
    expect(buildUrl('filtros')).toBe('http://api.test/api/v1/filtros')
  })
})

describe('getJson', () => {
  it('devuelve data y meta', async () => {
    mockFetch({ resumen: [200, { data: { total_estudiantes: 3 }, meta: { suprimido: false } }] })

    const body = await getJson('resumen')

    expect(body.data.total_estudiantes).toBe(3)
    expect(body.meta.suprimido).toBe(false)
  })

  it('muestra el primer mensaje de validación de la API', async () => {
    mockFetch({
      'resumen?cohorte=2024': [422, {
        error: { codigo: 'parametros_invalidos', mensaje: 'Los filtros enviados no son válidos.', detalles: { cohorte: ['Formato inválido.'] } },
      }],
    })

    await expect(getJson('resumen', { cohorte: '2024' })).rejects.toMatchObject({
      name: 'ApiError', status: 422, codigo: 'parametros_invalidos', message: 'Formato inválido.',
    })
  })

  it('explica el error cuando la API no responde', async () => {
    mockFetch(() => new TypeError('Failed to fetch'))

    const error = await getJson('resumen').catch((e) => e)

    expect(error).toBeInstanceOf(ApiError)
    expect(error.message).toMatch(/No fue posible conectarse con la API/)
  })

  it('usa el mensaje de la API en errores del servidor', async () => {
    mockFetch({ resumen: [503, { error: { codigo: 'base_de_datos_no_disponible', mensaje: 'No fue posible consultar la información.' } }] })

    await expect(getJson('resumen')).rejects.toThrow('No fue posible consultar la información.')
  })

  it('guarda la respuesta en caché y la ignora si se pide', async () => {
    const fetchSpy = mockFetch({ filtros: [200, { data: [] }] })

    await getJson('filtros')
    await getJson('filtros')
    expect(fetchSpy).toHaveBeenCalledTimes(1)

    await getJson('filtros', {}, { useCache: false })
    expect(fetchSpy).toHaveBeenCalledTimes(2)
  })
})

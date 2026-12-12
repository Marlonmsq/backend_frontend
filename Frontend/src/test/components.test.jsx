import { render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'
import ChartCard from '../components/ChartCard'
import FiltersBar from '../components/FiltersBar'
import KpiGrid from '../components/KpiGrid'
import { mockFetch } from './setup'

const query = (extra) => ({ loading: false, error: null, data: [1], meta: {}, reload: vi.fn(), ...extra })

describe('ChartCard', () => {
  it('muestra el gráfico y la tabla de datos cuando hay datos', () => {
    render(
      <ChartCard id="x" titulo="Título" pregunta="¿Pregunta?" query={query()} isEmpty={() => false} tabla={<p>tabla</p>}>
        <p>gráfico</p>
      </ChartCard>,
    )

    expect(screen.getByRole('heading', { name: 'Título' })).toBeInTheDocument()
    expect(screen.getByText('gráfico')).toBeInTheDocument()
    expect(screen.getByText('Ver datos en tabla')).toBeInTheDocument()
  })

  it('protege los datos cuando la API los suprime', () => {
    render(
      <ChartCard id="x" titulo="Alertas" query={query({ data: [], meta: { suprimido: true, motivo: 'Grupo pequeño.' } })}>
        <p>gráfico</p>
      </ChartCard>,
    )

    expect(screen.getByText(/Información protegida/)).toBeInTheDocument()
    expect(screen.getByText(/Grupo pequeño/)).toBeInTheDocument()
    expect(screen.queryByText('gráfico')).not.toBeInTheDocument()
  })

  it('protege los datos cuando todas las filas vienen suprimidas', () => {
    const filas = [{ cohorte: '2024-1', suprimido: true }, { cohorte: '2024-2', suprimido: true }]
    render(
      <ChartCard
        id="x"
        titulo="Rendimiento"
        query={query({ data: filas })}
        isEmpty={(d) => d.length === 0}
        isProtected={(d) => d.every((fila) => fila.suprimido)}
        tabla={<p>tabla</p>}
      >
        <p>gráfico</p>
      </ChartCard>,
    )

    expect(screen.getByText(/Información protegida/)).toBeInTheDocument()
    expect(screen.queryByText('gráfico')).not.toBeInTheDocument()
    expect(screen.queryByText('Ver datos en tabla')).not.toBeInTheDocument()
  })

  it('informa el error y permite reintentar', async () => {
    const reload = vi.fn()
    render(
      <ChartCard id="x" titulo="T" query={query({ data: null, error: new Error('La API no responde.'), reload })}>
        <p>gráfico</p>
      </ChartCard>,
    )

    expect(screen.getByRole('alert')).toHaveTextContent('La API no responde.')
    await userEvent.click(screen.getByRole('button', { name: 'Reintentar' }))
    expect(reload).toHaveBeenCalled()
  })

  it('avisa cuando no hay datos', () => {
    render(
      <ChartCard id="x" titulo="T" query={query({ data: [] })} isEmpty={(d) => d.length === 0}>
        <p>gráfico</p>
      </ChartCard>,
    )

    expect(screen.getByText('No hay datos para los filtros seleccionados.')).toBeInTheDocument()
  })
})

describe('FiltersBar', () => {
  it('carga las opciones desde la API y notifica los cambios', async () => {
    mockFetch({
      filtros: [200, {
        data: { cohortes: ['2025-1', '2024-2'], estados: [{ valor: 'en_riesgo', etiqueta: 'En riesgo' }], periodos: [] },
      }],
    })
    const onChange = vi.fn()
    render(<FiltersBar filtros={{ cohorte: '', estado: '' }} onChange={onChange} />)

    await screen.findByRole('option', { name: '2024-2' })
    await userEvent.selectOptions(screen.getByLabelText('Cohorte de ingreso'), '2024-2')
    expect(onChange).toHaveBeenCalledWith({ cohorte: '2024-2', estado: '' })

    await userEvent.selectOptions(screen.getByLabelText('Estado del estudiante'), 'en_riesgo')
    expect(onChange).toHaveBeenCalledWith({ cohorte: '', estado: 'en_riesgo' })
    expect(screen.getByRole('button', { name: 'Limpiar filtros' })).toBeDisabled()
  })
})

describe('KpiGrid', () => {
  it('muestra los indicadores con formato colombiano', async () => {
    mockFetch({
      resumen: [200, {
        data: {
          total_estudiantes: 1508, en_riesgo: { cantidad: 76, porcentaje: 15 }, papa_promedio: 3.87,
          papa_bajo_umbral: { umbral: 3, cantidad: 15, porcentaje: 1 }, avance_promedio: 51.59, alertas_abiertas: 20,
          con_experiencias_validadas: { cantidad: 1, porcentaje: 0.2 }, trabajos_grado_en_curso: 1, practicas_activas: 1,
        },
        meta: { suprimido: false },
      }],
    })
    render(<KpiGrid filtros={{}} />)

    expect(await screen.findByText('1.508')).toBeInTheDocument()
    expect(screen.getByText('3,87')).toBeInTheDocument()
    expect(screen.getByText('15,0 % del grupo')).toBeInTheDocument()
  })

  it('informa cuando la API no puede responder', async () => {
    mockFetch(() => new TypeError('Failed to fetch'))
    render(<KpiGrid filtros={{}} />)

    await waitFor(() => expect(screen.getByRole('alert')).toHaveTextContent(/No fue posible conectarse con la API/))
  })
})

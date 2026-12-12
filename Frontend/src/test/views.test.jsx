import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { useState } from 'react'
import { describe, expect, it } from 'vitest'
import Tabs from '../components/Tabs'
import App from '../App'
import SaberProChart from '../components/charts/SaberProChart'
import AcompanamientoView from '../views/AcompanamientoView'
import GradoView from '../views/GradoView'
import PracticasView from '../views/PracticasView'
import { mockApi, mockFetch, RESPUESTAS } from './setup'

const PESTANAS = [{ id: 'a', etiqueta: 'Uno' }, { id: 'b', etiqueta: 'Dos' }, { id: 'c', etiqueta: 'Tres' }]

function TabsDePrueba() {
  const [activa, setActiva] = useState('a')
  return <Tabs pestanas={PESTANAS} activa={activa} onChange={setActiva} etiqueta="Prueba" />
}

describe('Tabs', () => {
  it('cambia de pestaña con clic y con teclado', async () => {
    render(<TabsDePrueba />)
    const uno = screen.getByRole('tab', { name: 'Uno' })
    expect(uno).toHaveAttribute('aria-selected', 'true')

    await userEvent.click(screen.getByRole('tab', { name: 'Dos' }))
    expect(screen.getByRole('tab', { name: 'Dos' })).toHaveAttribute('aria-selected', 'true')
    expect(uno).toHaveAttribute('tabindex', '-1')

    await userEvent.keyboard('{ArrowRight}')
    expect(screen.getByRole('tab', { name: 'Tres' })).toHaveFocus()
    await userEvent.keyboard('{ArrowRight}')
    expect(uno).toHaveAttribute('aria-selected', 'true')
    await userEvent.keyboard('{End}')
    expect(screen.getByRole('tab', { name: 'Tres' })).toHaveAttribute('aria-selected', 'true')
  })
})

describe('App', () => {
  it('lee la vista de la URL y la actualiza al cambiar de pestaña', async () => {
    mockApi()
    window.history.replaceState(null, '', '/?vista=acompanamiento&cohorte=2024-1')
    render(<App />)

    expect(screen.getByRole('tab', { name: 'Acompañamiento' })).toHaveAttribute('aria-selected', 'true')
    expect(screen.getByRole('tabpanel')).toHaveAttribute('aria-labelledby', 'tab-acompanamiento')

    await userEvent.click(screen.getByRole('tab', { name: 'Rendimiento' }))
    expect(window.location.search).toBe('?vista=rendimiento&cohorte=2024-1')

    await userEvent.click(screen.getByRole('tab', { name: 'Resumen' }))
    expect(window.location.search).toBe('?cohorte=2024-1')
  })

  it('usa la pestaña Resumen si la vista de la URL no existe', () => {
    mockApi()
    window.history.replaceState(null, '', '/?vista=otra')
    render(<App />)

    expect(screen.getByRole('tab', { name: 'Resumen' })).toHaveAttribute('aria-selected', 'true')
  })
})

describe('Vistas por categoría', () => {
  it('pestaña de prácticas: estados, cobertura y agrupación por sector o tamaño', async () => {
    mockApi()
    render(<PracticasView filtros={{ cohorte: '', estado: '' }} />)

    expect(await screen.findByText('6 del grupo seleccionado')).toBeInTheDocument()
    expect(screen.getByText('5,5 meses')).toBeInTheDocument()
    expect(screen.getByText('En curso:', { exact: false })).toBeInTheDocument()

    const tamano = screen.getByRole('button', { name: 'Tamaño' })
    expect(tamano).toHaveAttribute('aria-pressed', 'false')
    await userEvent.click(tamano)
    expect(tamano).toHaveAttribute('aria-pressed', 'true')
    expect(screen.getByRole('columnheader', { name: 'Tamaño de la empresa' })).toBeInTheDocument()
  })

  it('pestaña de trabajo de grado: totales por estado sumando las modalidades', async () => {
    mockApi()
    render(<GradoView filtros={{ cohorte: '', estado: '' }} />)

    // 2 + 1 en desarrollo, 3 finalizados, 1 cancelado y 1 en evaluación: 8 en total.
    const leyenda = await screen.findByRole('list', { name: 'Leyenda' })
    expect(leyenda).toHaveTextContent('En desarrollo: 3 (37,5 %)')
    expect(leyenda).toHaveTextContent('Finalizado: 3 (37,5 %)')
    expect(leyenda).toHaveTextContent('Cancelado: 1 (12,5 %)')
  })

  it('pestaña de acompañamiento: cobertura y protección de grupos pequeños', async () => {
    mockFetch((ruta) => {
      if (ruta.startsWith('acompanamiento/resumen')) return [200, { data: RESPUESTAS['acompanamiento/resumen'], meta: { suprimido: false } }]
      return [200, { data: [], meta: { suprimido: true, motivo: 'Grupo pequeño.' } }]
    })
    render(<AcompanamientoView filtros={{ cohorte: '', estado: '' }} />)

    expect(await screen.findByText('2,4 por estudiante atendido')).toBeInTheDocument()
    expect(screen.getByText('8 estudiantes')).toBeInTheDocument()
    // Tutorías, alertas y solicitudes al comité vienen suprimidas por la API.
    expect(await screen.findAllByText(/Información protegida/)).toHaveLength(3)
  })

  it('Saber Pro: promedio y cobertura en la nota, rangos en la tabla', async () => {
    mockApi()
    render(<SaberProChart filtros={{ cohorte: '', estado: '' }} />)

    expect(await screen.findByText(/Promedio global: 178,4 puntos/)).toHaveTextContent('el 60,0 % del grupo')
    expect(screen.getByRole('rowheader', { name: '170 a 189' })).toBeInTheDocument()
  })
})

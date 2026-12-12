import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { useState } from 'react'
import { describe, expect, it } from 'vitest'
import Tabs from '../components/Tabs'
import App from '../App'
import { mockApi } from './setup'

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

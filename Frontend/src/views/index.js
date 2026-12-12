import AcompanamientoView from './AcompanamientoView'
import GradoView from './GradoView'
import PracticasView from './PracticasView'
import RendimientoView from './RendimientoView'
import ResumenView from './ResumenView'

// Orden y nombre de las pestañas del dashboard. El id es el valor de ?vista= en la URL.
export const VISTAS = [
  { id: 'resumen', etiqueta: 'Resumen', Componente: ResumenView },
  { id: 'rendimiento', etiqueta: 'Rendimiento', Componente: RendimientoView },
  { id: 'practicas', etiqueta: 'Prácticas', Componente: PracticasView },
  { id: 'grado', etiqueta: 'Trabajo de grado', Componente: GradoView },
  { id: 'acompanamiento', etiqueta: 'Acompañamiento', Componente: AcompanamientoView },
]

export const VISTA_INICIAL = VISTAS[0].id

export const esVista = (id) => VISTAS.some((vista) => vista.id === id)

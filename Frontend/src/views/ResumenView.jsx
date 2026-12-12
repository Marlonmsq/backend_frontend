import CohorteChart from '../components/charts/CohorteChart'
import EstadoChart from '../components/charts/EstadoChart'
import ExperienciasChart from '../components/charts/ExperienciasChart'

/** Pestaña Resumen: quiénes son los estudiantes y en qué participan más allá del aula. */
export default function ResumenView({ filtros }) {
  return (
    <div className="rejilla">
      <EstadoChart filtros={filtros} />
      <CohorteChart filtros={filtros} />
      <ExperienciasChart filtros={filtros} ancha />
    </div>
  )
}

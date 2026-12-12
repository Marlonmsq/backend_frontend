import PracticasCategoriaChart from '../components/charts/PracticasCategoriaChart'
import PracticasEstadoChart from '../components/charts/PracticasEstadoChart'
import PracticasIndicadores from '../components/charts/PracticasIndicadores'
import PracticasPeriodoChart from '../components/charts/PracticasPeriodoChart'

/** Pestaña Prácticas: vinculación de los estudiantes con el sector productivo. */
export default function PracticasView({ filtros }) {
  return (
    <div className="rejilla">
      <PracticasEstadoChart filtros={filtros} />
      <PracticasIndicadores filtros={filtros} />
      <PracticasCategoriaChart filtros={filtros} />
      <PracticasPeriodoChart filtros={filtros} />
    </div>
  )
}

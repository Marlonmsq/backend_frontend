import GradoEstadoChart from '../components/charts/GradoEstadoChart'
import GradoModalidadChart from '../components/charts/GradoModalidadChart'

/** Pestaña Trabajo de grado: modalidades y estados de los trabajos de grado. */
export default function GradoView({ filtros }) {
  return (
    <div className="rejilla">
      <GradoEstadoChart filtros={filtros} />
      <GradoModalidadChart filtros={filtros} />
    </div>
  )
}

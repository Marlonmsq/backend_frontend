import GradoPracticasTable from '../components/GradoPracticasTable'

/** Pestaña Trabajo de grado: modalidades y estados de los trabajos de grado. */
export default function GradoView({ filtros }) {
  return (
    <div className="rejilla">
      <GradoPracticasTable filtros={filtros} />
    </div>
  )
}

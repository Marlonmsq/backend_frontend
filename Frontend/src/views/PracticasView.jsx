import GradoPracticasTable from '../components/GradoPracticasTable'

/** Pestaña Prácticas: vinculación de los estudiantes con el sector productivo. */
export default function PracticasView({ filtros }) {
  return (
    <div className="rejilla">
      <GradoPracticasTable filtros={filtros} />
    </div>
  )
}

import AcompanamientoIndicadores from '../components/charts/AcompanamientoIndicadores'
import AlertasChart from '../components/charts/AlertasChart'
import SolicitudesChart from '../components/charts/SolicitudesChart'
import SolicitudesTutorChart from '../components/charts/SolicitudesTutorChart'
import TutoriasChart from '../components/charts/TutoriasChart'

/** Pestaña Acompañamiento: alertas tempranas y apoyo que reciben los estudiantes. */
export default function AcompanamientoView({ filtros }) {
  return (
    <div className="rejilla">
      <AcompanamientoIndicadores filtros={filtros} />
      <SolicitudesTutorChart filtros={filtros} />
      <TutoriasChart filtros={filtros} />
      <AlertasChart filtros={filtros} />
      <SolicitudesChart filtros={filtros} />
    </div>
  )
}

import AlertasChart from '../components/charts/AlertasChart'

/** Pestaña Acompañamiento: alertas tempranas y apoyo que reciben los estudiantes. */
export default function AcompanamientoView({ filtros }) {
  return (
    <div className="rejilla">
      <AlertasChart filtros={filtros} />
    </div>
  )
}

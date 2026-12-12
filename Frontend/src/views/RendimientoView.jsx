import DistribucionPapaChart from '../components/charts/DistribucionPapaChart'
import RendimientoChart from '../components/charts/RendimientoChart'

/** Pestaña Rendimiento: PAPA, avance en el plan de estudios y evaluación externa. */
export default function RendimientoView({ filtros }) {
  return (
    <div className="rejilla">
      <DistribucionPapaChart filtros={filtros} />
      <RendimientoChart filtros={filtros} />
    </div>
  )
}

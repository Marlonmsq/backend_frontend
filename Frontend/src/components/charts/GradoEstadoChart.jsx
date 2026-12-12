import { useApi } from '../../hooks/useApi'
import { ESTADO_GRADO_COLORS } from '../../colors'
import { fmtEntero } from '../../format'
import ChartCard from '../ChartCard'
import DataTable from '../DataTable'
import Donut from './Donut'

/** Dona: trabajos de grado por estado, sumando las modalidades (GET /trayectoria/grado-y-practicas). */
export default function GradoEstadoChart({ filtros }) {
  const query = useApi('trayectoria/grado-y-practicas', filtros)
  const trabajos = query.data?.trabajos_grado ?? []
  const filas = Object.entries(query.meta?.estados_grado ?? {}).map(([clave, etiqueta]) => ({
    clave,
    etiqueta,
    cantidad: trabajos.reduce((suma, fila) => suma + (fila[clave] ?? 0), 0),
  }))

  return (
    <ChartCard
      id="grado-estado"
      titulo="Estado de los trabajos de grado"
      pregunta="¿Cuántos trabajos siguen en desarrollo o en evaluación, cuántos terminaron y cuántos se cancelaron?"
      nota="Los trabajos en evaluación anticipan la carga de jurados del próximo periodo."
      query={query}
      isEmpty={(data) => data.trabajos_grado.every((fila) => fila.total === 0)}
      tabla={
        <DataTable
          caption="Trabajos de grado por estado"
          columnas={[
            { clave: 'etiqueta', titulo: 'Estado' },
            { clave: 'cantidad', titulo: 'Trabajos', numerica: true, formato: fmtEntero },
          ]}
          filas={filas}
        />
      }
    >
      <Donut filas={filas} colores={ESTADO_GRADO_COLORS} etiquetaTotal="trabajos" />
    </ChartCard>
  )
}

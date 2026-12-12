import { useApi } from '../../hooks/useApi'
import { PRACTICA_COLORS } from '../../colors'
import { fmtEntero } from '../../format'
import ChartCard from '../ChartCard'
import DataTable from '../DataTable'
import Donut from './Donut'

/** Dona: prácticas en curso, por iniciar y finalizadas (GET /practicas/resumen). */
export default function PracticasEstadoChart({ filtros }) {
  const query = useApi('practicas/resumen', filtros)
  const filas = (query.data?.por_estado ?? []).map((fila) => ({ ...fila, clave: fila.estado }))

  return (
    <ChartCard
      id="practicas-estado"
      titulo="Estado de las prácticas"
      pregunta="¿Cuántas prácticas están en curso hoy, cuántas están por iniciar y cuántas ya terminaron?"
      nota="El estado se calcula con las fechas de inicio y fin de cada práctica respecto a hoy."
      query={query}
      isEmpty={(data) => data.total === 0}
      tabla={
        <DataTable
          caption="Prácticas por estado"
          columnas={[
            { clave: 'etiqueta', titulo: 'Estado' },
            { clave: 'cantidad', titulo: 'Prácticas', numerica: true, formato: fmtEntero },
          ]}
          filas={filas}
        />
      }
    >
      <Donut filas={filas} colores={PRACTICA_COLORS} etiquetaTotal="prácticas" />
    </ChartCard>
  )
}

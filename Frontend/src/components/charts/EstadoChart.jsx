import { useApi } from '../../hooks/useApi'
import { ESTADO_COLORS } from '../../colors'
import { fmtEntero, fmtPorcentaje } from '../../format'
import ChartCard from '../ChartCard'
import DataTable from '../DataTable'
import Donut from './Donut'

/** Gráfico de dona: composición de la población por estado (GET /estudiantes/por-estado). */
export default function EstadoChart({ filtros }) {
  // El filtro de estado no aplica: con él la dona tendría una sola porción.
  const query = useApi('estudiantes/por-estado', { cohorte: filtros.cohorte })
  const filas = (query.data ?? []).map((fila) => ({ ...fila, clave: fila.estado }))

  return (
    <ChartCard
      id="estado"
      titulo="Estado de los estudiantes"
      pregunta="¿Qué proporción de estudiantes está activa, en riesgo, de intercambio o egresada?"
      nota="Este gráfico no aplica el filtro de estado."
      query={query}
      isEmpty={(data) => data.every((fila) => fila.cantidad === 0)}
      tabla={
        <DataTable
          caption="Estudiantes por estado"
          columnas={[
            { clave: 'etiqueta', titulo: 'Estado' },
            { clave: 'cantidad', titulo: 'Estudiantes', numerica: true, formato: fmtEntero },
            { clave: 'porcentaje', titulo: 'Porcentaje', numerica: true, formato: fmtPorcentaje },
          ]}
          filas={query.data ?? []}
        />
      }
    >
      <Donut filas={filas} colores={ESTADO_COLORS} etiquetaTotal="estudiantes" />
    </ChartCard>
  )
}

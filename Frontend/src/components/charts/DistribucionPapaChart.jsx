import { Bar, BarChart, CartesianGrid, LabelList, Rectangle, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'
import { useApi } from '../../hooks/useApi'
import { COLORS } from '../../colors'
import { fmtEntero, fmtPapa } from '../../format'
import ChartCard from '../ChartCard'
import DataTable from '../DataTable'
import { axisProps, CHART_HEIGHT, gridProps, tooltipProps } from './common'

/** Histograma: estudiantes por rango de PAPA actual (GET /rendimiento/distribucion-papa). */
export default function DistribucionPapaChart({ filtros }) {
  const query = useApi('rendimiento/distribucion-papa', filtros)
  const umbral = query.meta?.papa_alerta ?? 3

  return (
    <ChartCard
      id="distribucion"
      titulo="Distribución del PAPA"
      pregunta={`¿Cuántos estudiantes tienen un PAPA por debajo de ${fmtPapa(umbral)}, el umbral de alerta académica?`}
      nota={`En rojo, el rango por debajo del umbral de alerta (${fmtPapa(umbral)}).`}
      query={query}
      isEmpty={(data) => data.every((fila) => fila.cantidad === 0)}
      tabla={
        <DataTable
          caption="Estudiantes por rango de PAPA"
          columnas={[
            { clave: 'rango', titulo: 'Rango de PAPA' },
            { clave: 'cantidad', titulo: 'Estudiantes', numerica: true, formato: fmtEntero },
          ]}
          filas={query.data ?? []}
        />
      }
    >
      <ResponsiveContainer width="100%" height={CHART_HEIGHT}>
        <BarChart data={query.data ?? []} margin={{ top: 20, right: 8, left: -12, bottom: 0 }} barCategoryGap="8%">
          <CartesianGrid {...gridProps} />
          <XAxis dataKey="rango" {...axisProps} />
          <YAxis {...axisProps} allowDecimals={false} />
          <Tooltip {...tooltipProps} formatter={(valor) => [fmtEntero(valor), 'Estudiantes']} />
          <Bar
            dataKey="cantidad"
            name="Estudiantes"
            radius={[4, 4, 0, 0]}
            isAnimationActive={false}
            shape={(props) => <Rectangle {...props} fill={props.payload.bajo_umbral ? COLORS.alerta : COLORS.hilo} />}
          >
            <LabelList dataKey="cantidad" position="top" fill={COLORS.tinta} fontSize={12} formatter={fmtEntero} />
          </Bar>
        </BarChart>
      </ResponsiveContainer>
    </ChartCard>
  )
}

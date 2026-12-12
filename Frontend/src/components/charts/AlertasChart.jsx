import { Bar, BarChart, CartesianGrid, Legend, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'
import { useApi } from '../../hooks/useApi'
import { COLORS } from '../../colors'
import { fmtEntero } from '../../format'
import ChartCard from '../ChartCard'
import DataTable from '../DataTable'
import { axisProps, CHART_HEIGHT, gridProps, legendProps, tooltipProps } from './common'

/** Barras horizontales apiladas: alertas tempranas por tipo, abiertas y atendidas (GET /alertas/por-tipo). */
export default function AlertasChart({ filtros }) {
  const query = useApi('alertas/por-tipo', filtros)

  return (
    <ChartCard
      id="alertas"
      titulo="Alertas tempranas por tipo"
      pregunta="¿Qué factores de riesgo se detectan con más frecuencia y cuántos siguen sin atenderse?"
      nota="Solo se muestran conteos agregados; nunca el detalle ni la identidad de los estudiantes."
      query={query}
      isEmpty={(data) => data.every((fila) => fila.abiertas + fila.atendidas === 0)}
      tabla={
        <DataTable
          caption="Alertas tempranas por tipo"
          columnas={[
            { clave: 'etiqueta', titulo: 'Tipo de alerta' },
            { clave: 'abiertas', titulo: 'Abiertas', numerica: true, formato: fmtEntero },
            { clave: 'atendidas', titulo: 'Atendidas', numerica: true, formato: fmtEntero },
            { clave: 'estudiantes', titulo: 'Estudiantes', numerica: true, formato: fmtEntero },
          ]}
          filas={query.data ?? []}
        />
      }
    >
      <ResponsiveContainer width="100%" height={CHART_HEIGHT}>
        <BarChart data={query.data ?? []} layout="vertical" margin={{ top: 8, right: 16, left: 8, bottom: 0 }}>
          <CartesianGrid {...gridProps} horizontal={false} vertical />
          <XAxis type="number" {...axisProps} allowDecimals={false} />
          <YAxis type="category" dataKey="etiqueta" {...axisProps} width={150} />
          <Tooltip {...tooltipProps} formatter={(valor, nombre) => [fmtEntero(valor), nombre]} />
          <Legend {...legendProps} />
          <Bar dataKey="abiertas" name="Abiertas" stackId="a" fill={COLORS.alerta} isAnimationActive={false} />
          <Bar dataKey="atendidas" name="Atendidas" stackId="a" fill={COLORS.neutro} radius={[0, 4, 4, 0]} isAnimationActive={false} />
        </BarChart>
      </ResponsiveContainer>
    </ChartCard>
  )
}

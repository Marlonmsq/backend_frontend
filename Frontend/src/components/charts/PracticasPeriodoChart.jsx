import { Bar, CartesianGrid, ComposedChart, Legend, Line, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'
import { useApi } from '../../hooks/useApi'
import { COLORS } from '../../colors'
import { fmtEntero } from '../../format'
import ChartCard from '../ChartCard'
import DataTable from '../DataTable'
import { axisProps, CHART_HEIGHT, gridProps, legendProps, tooltipProps } from './common'

/** Barras + línea en un solo eje: prácticas iniciadas y en curso por semestre (GET /practicas/por-periodo). */
export default function PracticasPeriodoChart({ filtros }) {
  const query = useApi('practicas/por-periodo', filtros)

  return (
    <ChartCard
      id="practicas-periodo"
      titulo="Prácticas por semestre"
      pregunta="¿Cuántas prácticas inician cada semestre y cuántas están en curso al mismo tiempo?"
      nota="Semestres por fecha: enero a junio es el periodo 1 y julio a diciembre el periodo 2."
      query={query}
      isEmpty={(data) => data.length === 0}
      tabla={
        <DataTable
          caption="Prácticas por semestre"
          columnas={[
            { clave: 'periodo', titulo: 'Semestre' },
            { clave: 'iniciadas', titulo: 'Iniciadas', numerica: true, formato: fmtEntero },
            { clave: 'en_curso', titulo: 'En curso', numerica: true, formato: fmtEntero },
          ]}
          filas={query.data ?? []}
        />
      }
    >
      <ResponsiveContainer width="100%" height={CHART_HEIGHT}>
        <ComposedChart data={query.data ?? []} margin={{ top: 8, right: 8, left: -12, bottom: 0 }}>
          <CartesianGrid {...gridProps} />
          <XAxis dataKey="periodo" {...axisProps} />
          <YAxis {...axisProps} allowDecimals={false} />
          <Tooltip {...tooltipProps} formatter={(valor, nombre) => [fmtEntero(valor), nombre]} />
          <Legend {...legendProps} />
          <Bar dataKey="iniciadas" name="Iniciadas" fill={COLORS.hitoTexto} radius={[4, 4, 0, 0]} maxBarSize={40} isAnimationActive={false} />
          <Line dataKey="en_curso" name="En curso" stroke={COLORS.hilo} strokeWidth={2} dot={{ r: 4, fill: COLORS.hilo, stroke: '#FFFFFF', strokeWidth: 2 }} isAnimationActive={false} />
        </ComposedChart>
      </ResponsiveContainer>
    </ChartCard>
  )
}

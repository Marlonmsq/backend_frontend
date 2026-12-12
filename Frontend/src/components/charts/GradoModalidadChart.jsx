import { Bar, BarChart, CartesianGrid, Legend, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'
import { useApi } from '../../hooks/useApi'
import { ESTADO_GRADO_COLORS } from '../../colors'
import { fmtEntero } from '../../format'
import ChartCard from '../ChartCard'
import DataTable from '../DataTable'
import { axisProps, CHART_HEIGHT, gridProps, legendProps, tooltipProps } from './common'

/** Barras horizontales apiladas: trabajos de grado por modalidad y estado (GET /trayectoria/grado-y-practicas). */
export default function GradoModalidadChart({ filtros }) {
  const query = useApi('trayectoria/grado-y-practicas', filtros)
  const estados = Object.entries(query.meta?.estados_grado ?? {})
  const filas = query.data?.trabajos_grado ?? []

  return (
    <ChartCard
      id="grado-modalidad"
      titulo="Modalidades de grado"
      pregunta="¿Qué modalidades eligen los estudiantes y en qué estado va cada una?"
      nota="Cifras agregadas: no se muestran títulos ni directores."
      query={query}
      isEmpty={(data) => data.trabajos_grado.every((fila) => fila.total === 0)}
      tabla={
        <DataTable
          caption="Trabajos de grado por modalidad y estado"
          columnas={[
            { clave: 'etiqueta', titulo: 'Modalidad' },
            ...estados.map(([clave, titulo]) => ({ clave, titulo, numerica: true, formato: fmtEntero })),
            { clave: 'total', titulo: 'Total', numerica: true, formato: fmtEntero },
          ]}
          filas={filas}
        />
      }
    >
      <ResponsiveContainer width="100%" height={CHART_HEIGHT}>
        <BarChart data={filas} layout="vertical" margin={{ top: 8, right: 16, left: 8, bottom: 0 }} barCategoryGap="28%">
          <CartesianGrid {...gridProps} horizontal={false} vertical />
          <XAxis type="number" {...axisProps} allowDecimals={false} />
          <YAxis type="category" dataKey="etiqueta" {...axisProps} width={170} />
          <Tooltip {...tooltipProps} formatter={(valor, nombre) => [fmtEntero(valor), nombre]} />
          <Legend {...legendProps} />
          {estados.map(([clave, titulo]) => (
            <Bar
              key={clave}
              dataKey={clave}
              name={titulo}
              stackId="g"
              fill={ESTADO_GRADO_COLORS[clave]}
              stroke="#FFFFFF"
              strokeWidth={2}
              isAnimationActive={false}
            />
          ))}
        </BarChart>
      </ResponsiveContainer>
    </ChartCard>
  )
}

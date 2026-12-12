import { Bar, BarChart, CartesianGrid, LabelList, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'
import { useApi } from '../../hooks/useApi'
import { COLORS } from '../../colors'
import { fmtDecimal, fmtEntero, fmtPorcentaje } from '../../format'
import ChartCard from '../ChartCard'
import DataTable from '../DataTable'
import { axisProps, CHART_HEIGHT, gridProps, tooltipProps } from './common'

/** Histograma: estudiantes por rango de puntaje global de Saber Pro (GET /rendimiento/saber-pro). */
export default function SaberProChart({ filtros }) {
  const query = useApi('rendimiento/saber-pro', filtros)
  const data = Array.isArray(query.data) ? null : query.data

  return (
    <ChartCard
      id="saber-pro"
      titulo="Resultados Saber Pro"
      pregunta="¿Cómo se distribuyen los puntajes globales de Saber Pro de los estudiantes que ya lo presentaron?"
      nota={
        data && data.estudiantes_con_resultado.cantidad > 0
          ? `Promedio global: ${fmtDecimal(data.promedio)} puntos (escala 0 a 300). Lo han presentado ${fmtEntero(data.estudiantes_con_resultado.cantidad)} estudiantes, el ${fmtPorcentaje(data.estudiantes_con_resultado.porcentaje)} del grupo; se usa su resultado más reciente.`
          : 'Se usa el resultado más reciente de cada estudiante (escala 0 a 300).'
      }
      query={query}
      isEmpty={(d) => !d.estudiantes_con_resultado || d.estudiantes_con_resultado.cantidad === 0}
      tabla={
        <DataTable
          caption="Estudiantes por rango de puntaje Saber Pro"
          columnas={[
            { clave: 'rango', titulo: 'Puntaje global' },
            { clave: 'cantidad', titulo: 'Estudiantes', numerica: true, formato: fmtEntero },
          ]}
          filas={data?.rangos ?? []}
        />
      }
    >
      <ResponsiveContainer width="100%" height={CHART_HEIGHT}>
        <BarChart data={data?.rangos ?? []} margin={{ top: 20, right: 8, left: -12, bottom: 0 }} barCategoryGap="8%">
          <CartesianGrid {...gridProps} />
          <XAxis dataKey="rango" {...axisProps} />
          <YAxis {...axisProps} allowDecimals={false} />
          <Tooltip {...tooltipProps} formatter={(valor) => [fmtEntero(valor), 'Estudiantes']} />
          <Bar dataKey="cantidad" name="Estudiantes" fill={COLORS.brote} radius={[4, 4, 0, 0]} isAnimationActive={false}>
            <LabelList dataKey="cantidad" position="top" fill={COLORS.tinta} fontSize={12} formatter={fmtEntero} />
          </Bar>
        </BarChart>
      </ResponsiveContainer>
    </ChartCard>
  )
}

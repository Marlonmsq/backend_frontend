import { Legend, PolarAngleAxis, PolarGrid, PolarRadiusAxis, Radar, RadarChart, ResponsiveContainer, Tooltip } from 'recharts'
import { useApi } from '../../hooks/useApi'
import { COLORS } from '../../colors'
import { fmtEntero } from '../../format'
import ChartCard from '../ChartCard'
import DataTable from '../DataTable'
import { CHART_HEIGHT, legendProps, tooltipProps } from './common'

/** Radar: experiencias formativas por categoría (GET /trayectoria/experiencias). */
export default function ExperienciasChart({ filtros }) {
  const query = useApi('trayectoria/experiencias', filtros)

  return (
    <ChartCard
      id="experiencias"
      titulo="Experiencias formativas"
      pregunta="¿En qué espacios más allá del aula participan los estudiantes: investigación, vinculación, eventos, deporte y cultura?"
      nota="Cuenta las experiencias validadas por Coordinación y las pendientes de validar; las rechazadas no se incluyen."
      query={query}
      isEmpty={(data) => data.length === 0 || data.every((fila) => fila.validadas + fila.pendientes === 0)}
      tabla={
        <DataTable
          caption="Experiencias formativas por categoría"
          columnas={[
            { clave: 'categoria', titulo: 'Categoría' },
            { clave: 'validadas', titulo: 'Validadas', numerica: true, formato: fmtEntero },
            { clave: 'pendientes', titulo: 'Pendientes', numerica: true, formato: fmtEntero },
            { clave: 'estudiantes', titulo: 'Estudiantes', numerica: true, formato: fmtEntero },
          ]}
          filas={query.data ?? []}
        />
      }
    >
      <ResponsiveContainer width="100%" height={CHART_HEIGHT}>
        <RadarChart data={query.data ?? []} outerRadius="70%">
          <PolarGrid stroke={COLORS.linea} />
          <PolarAngleAxis dataKey="categoria" tick={{ fill: COLORS.texto2, fontSize: 12 }} />
          <PolarRadiusAxis angle={90} allowDecimals={false} tick={{ fill: COLORS.texto2, fontSize: 11 }} />
          <Tooltip {...tooltipProps} formatter={(valor, nombre) => [fmtEntero(valor), nombre]} />
          <Legend {...legendProps} />
          <Radar dataKey="validadas" name="Validadas" stroke={COLORS.brote} fill={COLORS.brote} fillOpacity={0.35} isAnimationActive={false} />
          <Radar dataKey="pendientes" name="Pendientes" stroke={COLORS.hitoTexto} fill={COLORS.hitoTexto} fillOpacity={0.15} isAnimationActive={false} />
        </RadarChart>
      </ResponsiveContainer>
    </ChartCard>
  )
}

import { Bar, BarChart, CartesianGrid, Legend, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'
import { useApi } from '../../hooks/useApi'
import { COLORS } from '../../colors'
import { fmtEntero } from '../../format'
import ChartCard from '../ChartCard'
import DataTable from '../DataTable'
import { axisProps, CHART_HEIGHT, gridProps, legendProps, tooltipProps } from './common'

/**
 * Barras horizontales apiladas: experiencias formativas por categoría, validadas y pendientes, de mayor a menor
 * (GET /trayectoria/experiencias). Reemplaza al radar, que con pocas categorías ocupadas era difícil de leer.
 */
export default function ExperienciasChart({ filtros, ancha = false }) {
  const query = useApi('trayectoria/experiencias', filtros)
  const filas = [...(query.data ?? [])].sort(
    (a, b) => b.validadas + b.pendientes - (a.validadas + a.pendientes) || a.categoria.localeCompare(b.categoria, 'es'),
  )

  return (
    <ChartCard
      id="experiencias"
      titulo="Experiencias formativas"
      pregunta="¿En qué espacios más allá del aula participan los estudiantes: investigación, vinculación, eventos, deporte y cultura?"
      nota="Cuenta las experiencias validadas por Coordinación y las pendientes de validar; las rechazadas no se incluyen."
      className={ancha ? 'tarjeta--ancha' : ''}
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
          filas={filas}
        />
      }
    >
      <ResponsiveContainer width="100%" height={CHART_HEIGHT}>
        <BarChart data={filas} layout="vertical" margin={{ top: 8, right: 16, left: 8, bottom: 0 }} barCategoryGap="24%">
          <CartesianGrid {...gridProps} horizontal={false} vertical />
          <XAxis type="number" {...axisProps} allowDecimals={false} />
          <YAxis type="category" dataKey="categoria" {...axisProps} width={160} />
          <Tooltip {...tooltipProps} formatter={(valor, nombre) => [fmtEntero(valor), nombre]} />
          <Legend {...legendProps} />
          <Bar dataKey="validadas" name="Validadas" stackId="e" fill={COLORS.brote} stroke="#FFFFFF" strokeWidth={2} isAnimationActive={false} />
          <Bar dataKey="pendientes" name="Pendientes de validar" stackId="e" fill={COLORS.hitoTexto} stroke="#FFFFFF" strokeWidth={2} radius={[0, 4, 4, 0]} isAnimationActive={false} />
        </BarChart>
      </ResponsiveContainer>
    </ChartCard>
  )
}

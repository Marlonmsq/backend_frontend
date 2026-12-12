import { CartesianGrid, Legend, Line, LineChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'
import { useApi } from '../../hooks/useApi'
import { COLORS } from '../../colors'
import { fmtEntero } from '../../format'
import ChartCard from '../ChartCard'
import DataTable from '../DataTable'
import { axisProps, CHART_HEIGHT, gridProps, legendProps, tooltipProps } from './common'

const punto = (color) => ({ r: 4, fill: color, stroke: '#FFFFFF', strokeWidth: 2 })

/** Línea: tutorías y estudiantes atendidos por semestre (GET /acompanamiento/tutorias-por-periodo). */
export default function TutoriasChart({ filtros }) {
  const query = useApi('acompanamiento/tutorias-por-periodo', filtros)

  return (
    <ChartCard
      id="tutorias"
      titulo="Tutorías por semestre"
      pregunta="¿El acompañamiento crece o disminuye? ¿A cuántos estudiantes llega cada semestre?"
      nota="Semestres por fecha: enero a junio es el periodo 1 y julio a diciembre el periodo 2."
      query={query}
      isEmpty={(data) => data.length === 0}
      tabla={
        <DataTable
          caption="Tutorías por semestre"
          columnas={[
            { clave: 'periodo', titulo: 'Semestre' },
            { clave: 'tutorias', titulo: 'Tutorías', numerica: true, formato: fmtEntero },
            { clave: 'estudiantes', titulo: 'Estudiantes atendidos', numerica: true, formato: fmtEntero },
          ]}
          filas={query.data ?? []}
        />
      }
    >
      <ResponsiveContainer width="100%" height={CHART_HEIGHT}>
        <LineChart data={query.data ?? []} margin={{ top: 8, right: 16, left: -12, bottom: 0 }}>
          <CartesianGrid {...gridProps} />
          <XAxis dataKey="periodo" {...axisProps} padding={{ left: 16, right: 16 }} />
          <YAxis {...axisProps} allowDecimals={false} />
          <Tooltip {...tooltipProps} cursor={{ stroke: COLORS.linea }} formatter={(valor, nombre) => [fmtEntero(valor), nombre]} />
          <Legend {...legendProps} />
          <Line dataKey="tutorias" name="Tutorías" stroke={COLORS.hilo} strokeWidth={2} dot={punto(COLORS.hilo)} isAnimationActive={false} />
          <Line dataKey="estudiantes" name="Estudiantes atendidos" stroke={COLORS.logro} strokeWidth={2} strokeDasharray="5 4" dot={punto(COLORS.logro)} isAnimationActive={false} />
        </LineChart>
      </ResponsiveContainer>
    </ChartCard>
  )
}
